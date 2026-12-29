import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Destination } from '@/lib/models';
import { mergeDestinationsWithStore, saveStoreDestination } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  let destinations: any[] = [];
  try {
    await connectDB();
    destinations = await Destination.find().lean();
  } catch (error: any) {
    console.warn('DB connect failed in GET /api/destinations, falling back to static seed:', error?.message);
  }

  try {
    const { destinationsSeed } = await import('@/data/destinations');
    const existingIds = new Set(destinations.map((d: any) => d.id || String(d._id)));
    const fallback = destinationsSeed.filter((d: any) => !existingIds.has(d.id));
    const combined = [...destinations, ...fallback];
    const merged = mergeDestinationsWithStore(combined).filter(
      (d: any) => !/bahrain|saudi/i.test(`${d.id || ''} ${d.tag || ''} ${d.name || ''}`)
    );

    return NextResponse.json(merged);
  } catch (e) {
    console.error('Failed to load destinationsSeed:', e);
    return NextResponse.json(mergeDestinationsWithStore(destinations));
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || !body.name) {
      return NextResponse.json({ error: 'Destination name is required' }, { status: 400 });
    }

    if (!body.id) {
      body.id = 'dest-' + body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    if (!body.id) {
      body.id = 'dest-' + Date.now();
    }

    const { _id, ...cleanForMongo } = body;
    const mongoPayload =
      mongoose.isValidObjectId(_id) && /^[0-9a-fA-F]{24}$/.test(String(_id))
        ? { ...cleanForMongo, _id }
        : cleanForMongo;

    let created: any = null;
    try {
      await connectDB();
      created = await Destination.findOneAndUpdate(
        { id: body.id },
        { $set: mongoPayload },
        { new: true, upsert: true, runValidators: false }
      ).lean();
    } catch (dbErr: any) {
      console.warn('DB write failed in POST /api/destinations, persisting to dataStore:', dbErr?.message);
    }

    const saved = saveStoreDestination(body.id, created || { _id: 'dest-' + Date.now(), ...body });
    return NextResponse.json(saved, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create destination', message: error?.message }, { status: 500 });
  }
}
