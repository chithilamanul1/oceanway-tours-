import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Itinerary } from '@/lib/models';
import { mergeItinerariesWithStore, saveStoreItinerary } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  let itineraries: any[] = [];
  try {
    await connectDB();
    itineraries = await Itinerary.find().lean();
  } catch (error: any) {
    console.warn('DB connect failed in GET /api/itineraries, falling back to static seed:', error?.message);
  }

  try {
    const { extraItineraries } = await import('@/data/extraItineraries');
    const existingIds = new Set(itineraries.map((i: any) => i.id || String(i._id)));
    const unseeded = extraItineraries.filter((i: any) => !existingIds.has(i.id));
    const combined = [...itineraries, ...unseeded];

    const merged = mergeItinerariesWithStore(combined).filter(
      (i: any) => !/bahrain|saudi/i.test(`${i.id || ''} ${i.destinationName || ''}`)
    );

    const orderMap = new Map(extraItineraries.map((item: any, idx: number) => [item.id, idx]));
    merged.sort((a: any, b: any) => {
      const orderA = orderMap.has(a.id) ? (orderMap.get(a.id) as number) : 999;
      const orderB = orderMap.has(b.id) ? (orderMap.get(b.id) as number) : 999;
      return orderA - orderB;
    });

    return NextResponse.json(merged.length > 0 ? merged : extraItineraries);
  } catch (err: any) {
    console.error('Error in GET /api/itineraries:', err);
    return NextResponse.json({ error: 'Failed to fetch itineraries', details: err?.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || !body.title) {
      return NextResponse.json({ error: 'Itinerary title is required' }, { status: 400 });
    }

    if (!body.id) {
      body.id = body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    if (!body.id) {
      body.id = 'itin-' + Date.now();
    }

    if (!body.destinationId && body.destinationName) {
      body.destinationId =
        'dest-' + body.destinationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }

    const { _id, ...cleanForMongo } = body;
    const mongoPayload =
      mongoose.isValidObjectId(_id) && /^[0-9a-fA-F]{24}$/.test(String(_id))
        ? { ...cleanForMongo, _id }
        : cleanForMongo;

    let created: any = null;
    try {
      await connectDB();
      created = await Itinerary.findOneAndUpdate(
        { id: body.id },
        { $set: mongoPayload },
        { new: true, upsert: true, runValidators: false }
      ).lean();
    } catch (dbErr: any) {
      console.warn('DB write failed in POST /api/itineraries, persisting to dataStore:', dbErr?.message);
    }

    const saved = saveStoreItinerary(body.id, created || { _id: 'itin-' + Date.now(), ...body });
    return NextResponse.json(saved, { status: 201 });
  } catch (error: any) {
    console.error('Error in POST /api/itineraries:', error);
    return NextResponse.json({ error: 'Failed to create itinerary', message: error.message }, { status: 500 });
  }
}
