import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { BlogPost, MediaItem } from '@/lib/models';
import { getStoreBlogPost, saveStoreBlogPost, deleteStoreBlogPost, saveStoreMedia } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

function getMongoQuery(id: string) {
  if (mongoose.isValidObjectId(id) && /^[0-9a-fA-F]{24}$/.test(id)) {
    return { $or: [{ _id: id }, { id }] };
  }
  return { id };
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const stored = getStoreBlogPost(params.id);
    if (stored) return NextResponse.json(stored);

    try {
      await connectDB();
      const post = await BlogPost.findOne(getMongoQuery(params.id)).lean();
      if (post) return NextResponse.json(post);
    } catch (dbErr: any) {
      console.warn('DB read failed in GET /api/blog/[id]:', dbErr?.message);
    }

    const { blogPostsSeed } = await import('@/data/blogPosts');
    const fallback = blogPostsSeed.find((p: any) => p.id === params.id || p._id === params.id);
    if (fallback) return NextResponse.json(fallback);

    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch blog post', details: error?.message }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();

    const cleanContent = Array.isArray(body.content)
      ? body.content.map((p: any) => String(p).trim()).filter(Boolean)
      : [String(body.content || '').trim()].filter(Boolean);

    const safeContent = cleanContent.length > 0 ? cleanContent : ['Experience Sri Lanka with OceanWay Tours.'];

    const wordCount = safeContent.join(' ').split(/\s+/).filter(Boolean).length;
    const computedReadTime =
      Number(body.readTime) > 0 ? Number(body.readTime) : Math.max(2, Math.ceil(wordCount / 180));

    const safeExcerpt =
      body.excerpt && String(body.excerpt).trim()
        ? String(body.excerpt).trim()
        : safeContent[0].length > 180
        ? safeContent[0].slice(0, 177) + '...'
        : safeContent[0];

    const safeCategory = body.category && String(body.category).trim() ? String(body.category).trim() : 'Travel Guides';

    const cleanId = body.id || params.id;
    const updateData: any = {
      ...body,
      id: cleanId,
      content: safeContent,
      excerpt: safeExcerpt,
      category: safeCategory,
      readTime: computedReadTime,
    };

    const { _id, ...cleanForMongo } = updateData;
    const mongoPayload =
      mongoose.isValidObjectId(_id) && /^[0-9a-fA-F]{24}$/.test(String(_id))
        ? { ...cleanForMongo, _id }
        : cleanForMongo;

    let dbUpdated = null;

    try {
      await connectDB();
      dbUpdated = await BlogPost.findOneAndUpdate(
        getMongoQuery(params.id),
        { $set: mongoPayload },
        { new: true, upsert: true, runValidators: false }
      ).lean();

      if (body.image && (body.image.startsWith('data:image') || body.image.startsWith('http'))) {
        try {
          const mediaExists = await MediaItem.findOne({ url: body.image }).lean();
          if (!mediaExists) {
            await MediaItem.create({
              url: body.image,
              name: `${body.title || 'Blog'} Cover`,
              tags: ['Blog', safeCategory],
            });
            saveStoreMedia({
              url: body.image,
              name: `${body.title || 'Blog'} Cover`,
              tags: ['Blog', safeCategory],
            });
          }
        } catch {
          // ignore
        }
      }
    } catch (dbErr: any) {
      console.warn('DB update failed in PUT /api/blog/[id], persisting to dataStore:', dbErr?.message);
    }

    const saved = saveStoreBlogPost(params.id, dbUpdated || updateData);
    return NextResponse.json(saved, { status: 200 });
  } catch (error: any) {
    console.error('Error in PUT /api/blog/[id]:', error);
    return NextResponse.json({ error: 'Failed to update blog post', details: error?.message }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    try {
      await connectDB();
      await BlogPost.findOneAndDelete(getMongoQuery(params.id));
    } catch (dbErr: any) {
      console.warn('DB delete failed in DELETE /api/blog/[id]:', dbErr?.message);
    }

    deleteStoreBlogPost(params.id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete blog post', details: error?.message }, { status: 500 });
  }
}
