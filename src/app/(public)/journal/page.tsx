import type { Metadata } from 'next';
import { JournalClient } from './JournalClient';
import PageHero from '@/components/ui/PageHero';
import { connectDB } from '@/lib/mongodb';
import { BlogPost as BlogPostModel } from '@/lib/models';
import { mergeBlogPostsWithStore } from '@/lib/dataStore';

export const metadata: Metadata = {
  title: 'Travel Blog | OceanWay Tours',
  description: 'Destination guides, travel tips, wildlife safari stories, and planning advice from OceanWay Tours.',
};

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export default async function JournalPage() {
  let dbPosts: any[] = [];

  try {
    await connectDB();
    const raw = await BlogPostModel.find().sort({ createdAt: -1, date: -1 }).lean();
    if (raw && raw.length > 0) {
      dbPosts = JSON.parse(JSON.stringify(raw));
    }
  } catch (error) {
    console.warn('MongoDB fetch failed on Journal page:', error);
  }

  let seedPosts: any[] = [];
  try {
    const { blogPostsSeed } = await import('@/data/blogPosts');
    seedPosts = JSON.parse(JSON.stringify(blogPostsSeed));
  } catch (e) {}

  const existingIds = new Set(dbPosts.map((p: any) => p.id || String(p._id)));
  const fallback = seedPosts.filter((p: any) => !existingIds.has(p.id));
  const combined = [...dbPosts, ...fallback];
  const posts = mergeBlogPostsWithStore(combined).filter(
    (p: any) => !/bahrain|saudi/i.test(`${p.id || ''} ${p.title || ''}`)
  );

  return (
    <>
      <PageHero
        eyebrow="Travel Blog &amp; Journal"
        title="Stories, Guides &amp; Insights"
        description="Curated destination guides, practical travel planning advice, and authentic Sri Lankan stories from the OceanWay team."
        image="https://cdn.magicpatterns.com/patterns/generated-images/e1fa99c6-eafa-4f3f-abab-031adf7300bb.jpg"
      />
      <JournalClient posts={posts} />
    </>
  );
}
