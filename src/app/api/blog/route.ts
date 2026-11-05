import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { BlogPost, MediaItem } from '@/lib/models';
import { mergeBlogPostsWithStore, saveStoreBlogPost, saveStoreMedia } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  let posts: any[] = [];
  try {
    await connectDB();
    posts = await BlogPost.find().sort({ createdAt: -1, date: -1 }).lean();
  } catch (error: any) {
    console.warn('DB connect failed in GET /api/blog, falling back to static seed:', error?.message);
  }

  try {
    const { blogPostsSeed } = await import('@/data/blogPosts');
    const existingIds = new Set(posts.map((p: any) => p.id || String(p._id)));
    const fallback = blogPostsSeed.filter((p: any) => !existingIds.has(p.id));
    const combined = [...posts, ...fallback];
    const merged = mergeBlogPostsWithStore(combined);

    return NextResponse.json(merged);
  } catch (e) {
    console.error('Failed to load blogPostsSeed:', e);
    return NextResponse.json(mergeBlogPostsWithStore(posts));
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || !body.title || !String(body.title).trim()) {
      return NextResponse.json({ error: 'Blog title is required' }, { status: 400 });
    }

    // 1. Generate clean, unique URL slug
    let rawSlug = (body.id || body.title || '')
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (!rawSlug || rawSlug.length < 2) {
      rawSlug = 'post-' + Date.now();
    }

    // 2. Normalize fields & provide intelligent fallbacks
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
    const safeAuthor = body.author && String(body.author).trim() ? String(body.author).trim() : 'OceanWay Team';
    const safeDate = body.date && String(body.date).trim() ? String(body.date).trim() : new Date().toISOString().split('T')[0];
    const safeImage =
      body.image && String(body.image).trim()
        ? String(body.image).trim()
        : 'https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=1200&q=80';

    const normalizedPost: any = {
      id: rawSlug,
      title: String(body.title).trim(),
      excerpt: safeExcerpt,
      content: safeContent,
      author: safeAuthor,
      date: safeDate,
      category: safeCategory,
      image: safeImage,
      readTime: computedReadTime,
      seoTitle: body.seoTitle?.trim() || `${String(body.title).trim()} | OceanWay Tours`,
      seoDescription: body.seoDescription?.trim() || safeExcerpt,
    };

    // Strip client-side temporary _id if not a 24-char ObjectId
    if (body._id && mongoose.isValidObjectId(body._id) && /^[0-9a-fA-F]{24}$/.test(String(body._id))) {
      normalizedPost._id = body._id;
    }

    let savedDbItem: any = null;

    try {
      await connectDB();

      // Check if an existing post has this slug to avoid collision
      const existing = await BlogPost.findOne({ id: normalizedPost.id }).lean();
      if (existing && String((existing as any)._id) !== String(normalizedPost._id)) {
        normalizedPost.id = `${rawSlug}-${Date.now().toString().slice(-4)}`;
      }

      savedDbItem = await BlogPost.findOneAndUpdate(
        { id: normalizedPost.id },
        { $set: normalizedPost },
        { new: true, upsert: true, runValidators: false }
      ).lean();

      // If the post includes an image, automatically index it in Media Library
      if (safeImage && (safeImage.startsWith('data:image') || safeImage.startsWith('http'))) {
        try {
          const mediaExists = await MediaItem.findOne({ url: safeImage }).lean();
          if (!mediaExists) {
            await MediaItem.create({
              url: safeImage,
              name: `${normalizedPost.title} Cover`,
              tags: ['Blog', safeCategory],
            });
            saveStoreMedia({
              url: safeImage,
              name: `${normalizedPost.title} Cover`,
              tags: ['Blog', safeCategory],
            });
          }
        } catch {
          // Media auto-index non-fatal
        }
      }
    } catch (dbErr: any) {
      console.warn('DB write failed in POST /api/blog, persisting to dataStore:', dbErr?.message);
    }

    // Always persist to local store (guarantees offline persistence & reload durability)
    const storePost = saveStoreBlogPost(normalizedPost.id, savedDbItem || {
      _id: 'post-' + Date.now(),
      createdAt: new Date().toISOString(),
      ...normalizedPost,
    });

    return NextResponse.json(storePost, { status: 201 });
  } catch (error: any) {
    console.error('Error in POST /api/blog:', error);
    return NextResponse.json(
      { error: 'Failed to create blog post', message: error?.message || 'Server error' },
      { status: 500 }
    );
  }
}
