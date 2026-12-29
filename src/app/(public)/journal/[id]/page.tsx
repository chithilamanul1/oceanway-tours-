import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';
import { formatDate } from '@/utils/text';
import { connectDB } from '@/lib/mongodb';
import { BlogPost } from '@/lib/models';
import { getStoreBlogPost } from '@/lib/dataStore';
import mongoose from 'mongoose';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

async function findPost(rawId: string) {
  const decodedId = decodeURIComponent(rawId);

  // 1. Check dataStore override first
  const stored = getStoreBlogPost(rawId) || getStoreBlogPost(decodedId);
  if (stored) return stored;

  // 2. Query MongoDB
  try {
    await connectDB();
    const orConditions: any[] = [{ id: rawId }, { id: decodedId }];
    if (mongoose.isValidObjectId(rawId) && /^[0-9a-fA-F]{24}$/.test(rawId)) {
      orConditions.push({ _id: rawId });
    }
    const post = (await BlogPost.findOne({ $or: orConditions }).lean()) as any;
    if (post) return post;
  } catch (error) {
    console.warn('MongoDB lookup failed in ArticlePage:', error);
  }

  // 3. Fallback to static seed
  try {
    const { blogPostsSeed } = await import('@/data/blogPosts');
    const fallback = blogPostsSeed.find(
      (p: any) => p.id === rawId || p.id === decodedId || p._id === rawId
    );
    if (fallback) return fallback;
  } catch {}

  return null;
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const post = await findPost(params.id);
  if (!post) return { title: 'Post Not Found | OceanWay Tours' };

  return {
    title: post.seoTitle || `${post.title} | OceanWay Tours`,
    description: post.seoDescription || post.excerpt,
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      images: post.image ? [{ url: post.image }] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: { params: { id: string } }) {
  if (/bahrain|saudi/i.test(params.id)) notFound();
  const post = await findPost(params.id);
  if (!post || /bahrain|saudi/i.test(`${post.id || ''} ${post.title || ''}`)) notFound();

  const date = formatDate(post.date || new Date().toISOString());
  const paragraphs = Array.isArray(post.content)
    ? post.content.filter(Boolean)
    : [String(post.content || '')].filter(Boolean);

  const fallbackImage =
    'https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=1400&q=80';

  return (
    <article className="bg-canvas min-h-screen">
      <section className="bg-forest px-6 py-6 text-canvas lg:px-10">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/journal"
            className="inline-flex items-center gap-2 text-sm text-sand hover:text-white transition-colors"
          >
            <ArrowLeftIcon size={16} /> Back to Journal
          </Link>
        </div>
      </section>

      <header className="mx-auto max-w-5xl px-6 pb-10 pt-12 text-center lg:px-10 lg:pb-14 lg:pt-16">
        <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-terracotta bg-terracotta/10 px-3 py-1 rounded-full">
          {post.category || 'Travel Guides'}
        </span>
        <h1 className="mx-auto mt-5 max-w-4xl font-display text-4xl leading-[1.1] tracking-tight text-forest sm:text-5xl lg:text-6xl">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-charcoal/70">
            {post.excerpt}
          </p>
        )}
        <p className="mt-6 text-sm text-charcoal/60">
          By <span className="font-semibold text-charcoal">{post.author || 'OceanWay Team'}</span> · {date} ·{' '}
          {post.readTime || 3} min read
        </p>
      </header>

      {/* Hero Image */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <div className="overflow-hidden rounded-2xl shadow-md border border-line bg-sand aspect-[16/9] sm:aspect-[21/9]">
          <img
            src={post.image || fallbackImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Article Body */}
      <div className="mx-auto max-w-3xl px-6 py-12 lg:py-16">
        <div className="space-y-6 text-base sm:text-lg leading-relaxed text-charcoal/85">
          {paragraphs.map((paragraph: string, i: number) => (
            <p key={i} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-14 border-t border-line pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm text-charcoal/70">
          <div>
            <span>Interested in this destination? </span>
            <Link href="/contact" className="font-semibold text-brand hover:underline">
              Plan a private journey with us &rarr;
            </Link>
          </div>
          <Link
            href="/journal"
            className="inline-flex items-center gap-1.5 font-medium text-forest hover:text-brand transition-colors text-xs uppercase tracking-wider"
          >
            &larr; More stories
          </Link>
        </div>
      </div>
    </article>
  );
}
