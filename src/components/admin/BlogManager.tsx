'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  PlusCircle,
  Pencil,
  Trash2,
  X,
  PlusSquare,
  Loader2,
  ArrowLeft,
  ImageIcon,
  Clock,
  Tag,
  User,
  CalendarDays,
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
  Sparkles,
} from 'lucide-react';
import { compressImage } from '@/utils/imageCompressor';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BlogPost {
  _id?: string;
  id?: string;
  title: string;
  excerpt: string;
  content: string[]; // array of paragraphs
  author: string;
  date: string;
  category: string;
  image: string;
  readTime: number;
  seoTitle?: string;
  seoDescription?: string;
}

interface MediaItem {
  _id?: string;
  url: string;
  name?: string;
  tags?: string[];
}

type View = 'list' | 'form';

const QUICK_CATEGORIES = [
  'Travel Guides',
  'Travel Tips',
  'Sri Lanka',
  'Culture & Heritage',
  'Wildlife & Safari',
  'Beaches & Coastal',
  'Food & Dining',
  'Thailand',
  'Nepal',
  'India',
];

const EMPTY_POST: Omit<BlogPost, '_id' | 'id'> = {
  title: '',
  excerpt: '',
  content: [''],
  author: 'OceanWay Team',
  date: new Date().toISOString().split('T')[0],
  category: 'Travel Guides',
  image: '',
  readTime: 3,
  seoTitle: '',
  seoDescription: '',
};

function resolveId(post: BlogPost): string {
  return (post._id ?? post.id) as string;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-charcoal uppercase tracking-wide mb-1.5">
      {children}
      {required && <span className="text-terracotta ml-1">*</span>}
    </label>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function BlogManager() {
  const [view, setView] = useState<View>('list');
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Image upload state
  const [uploadingImage, setUploadingImage] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<Omit<BlogPost, '_id' | 'id'>>(EMPTY_POST);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => setSuccessMsg(null), 6000);
      return () => clearTimeout(t);
    }
  }, [successMsg]);

  // -------------------------------------------------------------------------
  // Data fetching
  // -------------------------------------------------------------------------

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/blog', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to fetch posts (${res.status})`);
      const data = await res.json();
      setPosts(Array.isArray(data) ? data : data.posts ?? []);
    } catch (err: unknown) {
      try {
        const { blogPostsSeed } = await import('@/data/blogPosts');
        setPosts(blogPostsSeed as any);
      } catch {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const loadMediaLibrary = async () => {
    setLoadingMedia(true);
    try {
      const res = await fetch('/api/media', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setMediaItems(data);
      }
    } catch {
      // ignore
    } finally {
      setLoadingMedia(false);
    }
  };

  const handleOpenMediaPicker = () => {
    setMediaPickerOpen(true);
    loadMediaLibrary();
  };

  // -------------------------------------------------------------------------
  // Navigation helpers
  // -------------------------------------------------------------------------

  function openCreate() {
    setEditingPost(null);
    setForm(EMPTY_POST);
    setError(null);
    setSuccessMsg(null);
    setView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openEdit(post: BlogPost) {
    setEditingPost(post);
    setForm({
      title: post.title || '',
      excerpt: post.excerpt || '',
      content: post.content?.length ? post.content : [''],
      author: post.author || 'OceanWay Team',
      date: post.date || new Date().toISOString().split('T')[0],
      category: post.category || 'Travel Guides',
      image: post.image || '',
      readTime: post.readTime || 3,
      seoTitle: post.seoTitle ?? '',
      seoDescription: post.seoDescription ?? '',
    });
    setError(null);
    setSuccessMsg(null);
    setView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function backToList() {
    setView('list');
    setEditingPost(null);
    setError(null);
  }

  // -------------------------------------------------------------------------
  // Form field helpers
  // -------------------------------------------------------------------------

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // Auto calculate reading time when content changes
  const updateContentAndMeta = (newContent: string[]) => {
    const text = newContent.join(' ');
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const estTime = Math.max(1, Math.ceil(words / 180));
    setForm((prev) => ({
      ...prev,
      content: newContent,
      readTime: prev.readTime === 3 || prev.readTime === 5 ? estTime : prev.readTime,
    }));
  };

  function setParagraph(index: number, value: string) {
    const updated = [...form.content];
    updated[index] = value;
    updateContentAndMeta(updated);
  }

  function addParagraph() {
    setField('content', [...form.content, '']);
  }

  function removeParagraph(index: number) {
    if (form.content.length === 1) {
      setField('content', ['']);
      return;
    }
    const updated = form.content.filter((_, i) => i !== index);
    updateContentAndMeta(updated);
  }

  // Handle image file upload (supports mobile camera & desktop files)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);

    try {
      const base64 = await compressImage(file, 1200, 0.78);
      setField('image', base64);
      setSuccessMsg('Photo uploaded and optimized successfully! ✨');

      // Auto index in media library
      fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: base64,
          name: `${form.title || 'Blog Post'} Cover`,
          tags: ['Blog', form.category || 'Article'],
        }),
      }).catch(() => {});
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Image compression failed. Please try a different photo.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // -------------------------------------------------------------------------
  // CRUD operations
  // -------------------------------------------------------------------------

  async function handleSave() {
    if (!form.title.trim()) {
      setError('Please provide a title for your blog post.');
      titleInputRef.current?.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);
    setError(null);

    // Clean content paragraphs
    const cleanContent = form.content.map((p) => p.trim()).filter(Boolean);
    const safeContent = cleanContent.length > 0 ? cleanContent : ['Explore Sri Lanka with OceanWay Tours.'];

    // Auto-generate excerpt if empty
    const safeExcerpt = form.excerpt.trim()
      ? form.excerpt.trim()
      : safeContent[0].length > 160
      ? safeContent[0].slice(0, 157) + '...'
      : safeContent[0];

    const safeCategory = form.category.trim() || 'Travel Guides';

    const payload: BlogPost = {
      ...form,
      title: form.title.trim(),
      excerpt: safeExcerpt,
      category: safeCategory,
      content: safeContent,
    };

    try {
      let res: Response;
      if (editingPost) {
        const id = resolveId(editingPost);
        res = await fetch(`/api/blog/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/blog', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || body.error || `Save failed (${res.status})`);
      }

      await fetchPosts();
      setSuccessMsg(editingPost ? 'Article updated successfully! 🎉' : 'Article published successfully! 🎉');
      backToList();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Save failed. Please check your network and try again.';
      setError(msg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(post: BlogPost) {
    const id = resolveId(post);
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;

    setDeleting(id);
    setError(null);
    try {
      const res = await fetch(`/api/blog/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      setPosts((prev) => prev.filter((p) => resolveId(p) !== id));
      setSuccessMsg(`"${post.title}" deleted.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeleting(null);
    }
  }

  // -------------------------------------------------------------------------
  // Filtered posts
  // -------------------------------------------------------------------------

  const filteredPosts = posts.filter(
    (p) =>
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase()) ||
      p.author?.toLowerCase().includes(search.toLowerCase())
  );

  // =========================================================================
  // RENDER - LIST VIEW
  // =========================================================================

  if (view === 'list') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-display text-forest">Blog &amp; Journal</h2>
            <p className="text-sm text-charcoal/60 mt-0.5">
              Publish travel stories, tour guides, and destination inspiration.
            </p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center justify-center gap-2 bg-brand text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-forest transition-colors shadow-xs text-sm"
          >
            <PlusCircle size={18} />
            Write New Post
          </button>
        </div>

        {/* Global Notifications */}
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-xl flex items-center justify-between shadow-xs animate-in fade-in">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              {successMsg}
            </span>
            <button onClick={() => setSuccessMsg(null)}>
              <X size={14} />
            </button>
          </div>
        )}

        {error && (
          <div className="bg-terracotta/10 border border-terracotta text-terracotta text-sm px-4 py-3 rounded-xl flex items-center justify-between shadow-xs animate-in fade-in">
            <span className="flex items-center gap-2">
              <AlertCircle size={16} />
              {error}
            </span>
            <button onClick={() => setError(null)}>
              <X size={14} />
            </button>
          </div>
        )}

        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40" />
          <input
            type="text"
            placeholder="Search articles by title, category, or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-line pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand shadow-xs"
          />
        </div>

        {/* Posts Table / Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="animate-spin text-brand" size={36} />
            <p className="text-xs text-charcoal/50">Loading articles...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20 px-4 bg-white border border-dashed border-line rounded-2xl">
            <p className="text-base font-semibold text-forest mb-1">
              {search ? 'No articles match your search' : 'No articles published yet'}
            </p>
            <p className="text-xs text-charcoal/60 mb-5 max-w-sm mx-auto">
              Share travel tips, highlights of Sri Lanka, and expert advice to inspire your travelers.
            </p>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 bg-brand text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-forest transition-colors"
            >
              <PlusCircle size={15} /> Write Your First Post
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-xs">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-sand/60 border-b border-line text-xs uppercase tracking-wide text-charcoal/70">
                  <th className="px-4 py-3.5 text-left font-semibold">Thumbnail</th>
                  <th className="px-4 py-3.5 text-left font-semibold">Title</th>
                  <th className="px-4 py-3.5 text-left font-semibold hidden sm:table-cell">Category</th>
                  <th className="px-4 py-3.5 text-left font-semibold hidden md:table-cell">Author</th>
                  <th className="px-4 py-3.5 text-left font-semibold hidden lg:table-cell">Date</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredPosts.map((post) => {
                  const id = resolveId(post);
                  return (
                    <tr key={id} className="hover:bg-sand/20 transition-colors">
                      <td className="px-4 py-3">
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-16 h-11 object-cover rounded-md border border-line bg-sand"
                          />
                        ) : (
                          <div className="w-16 h-11 bg-sand/60 rounded-md border border-line flex items-center justify-center">
                            <ImageIcon size={16} className="text-charcoal/30" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 max-w-xs sm:max-w-md">
                        <p className="font-semibold text-forest leading-snug line-clamp-1">{post.title}</p>
                        {post.excerpt && (
                          <p className="text-charcoal/60 text-xs mt-0.5 line-clamp-1">{post.excerpt}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="inline-block bg-brand/10 text-brand text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap">
                          {post.category || 'General'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-charcoal/70 text-xs hidden md:table-cell">
                        {post.author || 'OceanWay Team'}
                      </td>
                      <td className="px-4 py-3 text-charcoal/60 text-xs hidden lg:table-cell whitespace-nowrap">
                        {post.date}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEdit(post)}
                            className="flex items-center gap-1 border border-line px-3 py-1.5 rounded-md text-xs font-semibold text-forest hover:bg-mist transition-colors"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(post)}
                            disabled={deleting === id}
                            className="flex items-center gap-1 border border-terracotta/30 text-terracotta px-2.5 py-1.5 rounded-md text-xs font-semibold hover:bg-terracotta/10 transition-colors disabled:opacity-50"
                          >
                            {deleting === id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Trash2 size={13} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER - FORM VIEW (OPTIMIZED FOR PHONE & LAPTOP)
  // =========================================================================

  return (
    <div className="space-y-6 pb-20 sm:pb-8">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-line shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={backToList}
            className="flex items-center gap-1.5 border border-line px-3 py-1.5 rounded-lg text-xs font-semibold text-charcoal hover:bg-mist transition-colors"
          >
            <ArrowLeft size={14} /> Back
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-display text-forest leading-tight">
              {editingPost ? 'Edit Article' : 'Write New Article'}
            </h2>
            <p className="text-xs text-charcoal/60 hidden sm:block">
              {editingPost ? `Editing: ${editingPost.title}` : 'Fill in the details below and tap Publish.'}
            </p>
          </div>
        </div>

        {/* Top Quick Actions (visible on desktop) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={backToList}
            disabled={saving}
            className="hidden sm:inline-flex border border-line px-4 py-2 rounded-lg text-xs font-semibold text-charcoal hover:bg-mist transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-brand text-white px-6 py-2.5 rounded-lg font-bold hover:bg-forest transition-colors shadow-sm text-sm disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Saving...
              </>
            ) : editingPost ? (
              'Update Article'
            ) : (
              'Publish Article'
            )}
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="bg-terracotta/10 border-2 border-terracotta text-terracotta text-sm p-4 rounded-xl flex items-start justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="shrink-0 p-1">
            <X size={16} />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 rounded-xl flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main Grid: Left Editor & Right Meta */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Post Details Card */}
          <section className="bg-white border border-line rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
            <h3 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-line">
              <FileText size={16} className="text-brand" />
              1. Title &amp; Overview
            </h3>

            {/* Title */}
            <div>
              <FieldLabel required>Article Title</FieldLabel>
              <input
                ref={titleInputRef}
                type="text"
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g. 7 Hidden Waterfalls in Ella You Must Visit"
                className="w-full border border-line p-3 rounded-xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-brand bg-white"
              />
            </div>

            {/* Excerpt */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <FieldLabel>Short Summary / Excerpt</FieldLabel>
                <span className="text-[11px] text-charcoal/50">Appears on card previews</span>
              </div>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setField('excerpt', e.target.value)}
                placeholder="1-2 sentences summarizing the article (if left blank, automatically generated from your article)..."
                className="w-full border border-line p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand resize-none bg-white"
              />
            </div>

            {/* Category Quick Chips */}
            <div>
              <FieldLabel required>Category</FieldLabel>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {QUICK_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setField('category', cat)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                      form.category === cat
                        ? 'bg-brand text-white border-brand shadow-xs'
                        : 'bg-sand/40 border-line hover:border-brand text-charcoal/80'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                placeholder="Or type a custom category..."
                className="w-full border border-line p-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand bg-white"
              />
            </div>
          </section>

          {/* Article Paragraphs Card */}
          <section className="bg-white border border-line rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <h3 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-2">
                <Sparkles size={16} className="text-brand" />
                2. Article Content
                <span className="text-xs font-normal text-charcoal/50">
                  ({form.content.length} {form.content.length === 1 ? 'paragraph' : 'paragraphs'})
                </span>
              </h3>
              <button
                type="button"
                onClick={addParagraph}
                className="flex items-center gap-1.5 text-brand text-xs font-bold hover:text-forest transition-colors bg-brand/10 px-2.5 py-1 rounded-lg"
              >
                <PlusSquare size={14} /> Add Paragraph
              </button>
            </div>

            <div className="space-y-4">
              {form.content.map((para, idx) => (
                <div key={idx} className="space-y-1.5 group">
                  <div className="flex items-center justify-between text-xs text-charcoal/60 px-1">
                    <span className="font-semibold text-charcoal/70">Paragraph {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeParagraph(idx)}
                      disabled={form.content.length === 1 && !para}
                      className="text-terracotta hover:underline text-xs flex items-center gap-1 disabled:opacity-30"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={para}
                    onChange={(e) => setParagraph(idx, e.target.value)}
                    placeholder={`Write paragraph ${idx + 1} here... (You can write freely, include tips, advice, and recommendations)`}
                    className="w-full border border-line p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand resize-y bg-white leading-relaxed"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addParagraph}
              className="w-full border-2 border-dashed border-line hover:border-brand py-3 rounded-xl text-xs font-semibold text-charcoal/60 hover:text-brand transition-all flex items-center justify-center gap-2"
            >
              <PlusSquare size={16} /> Click to Add Another Paragraph
            </button>
          </section>

          {/* SEO Metadata Card */}
          <section className="bg-white border border-line rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-forest uppercase tracking-wider pb-2 border-b border-line">
              3. SEO Search Settings (Optional)
            </h3>
            <div>
              <FieldLabel>SEO Title</FieldLabel>
              <input
                type="text"
                value={form.seoTitle}
                onChange={(e) => setField('seoTitle', e.target.value)}
                placeholder="Leave blank to use article title"
                className="w-full border border-line p-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand bg-white"
              />
            </div>
            <div>
              <FieldLabel>SEO Description</FieldLabel>
              <textarea
                rows={2}
                value={form.seoDescription}
                onChange={(e) => setField('seoDescription', e.target.value)}
                placeholder="Leave blank to use excerpt"
                className="w-full border border-line p-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand resize-none bg-white"
              />
            </div>
          </section>
        </div>

        {/* Right Sidebar (Settings & Image) */}
        <div className="space-y-6">
          {/* Featured Image Card */}
          <section className="bg-white border border-line rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-line">
              <ImageIcon size={16} className="text-brand" />
              Featured Cover Image
            </h3>

            {/* Image Preview Box */}
            <div className="rounded-xl border border-line overflow-hidden bg-sand aspect-video relative flex items-center justify-center">
              {form.image ? (
                <>
                  <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setField('image', '')}
                    className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-1.5 rounded-full transition-colors"
                    title="Remove image"
                  >
                    <X size={14} />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-charcoal/40 p-4 text-center">
                  <ImageIcon size={32} />
                  <span className="text-xs">No cover image selected</span>
                </div>
              )}
            </div>

            {/* Upload & Media Actions */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {/* Upload Button */}
                <label className="flex items-center justify-center gap-1.5 bg-brand text-white px-3 py-2.5 rounded-xl text-xs font-bold cursor-pointer hover:bg-forest transition-colors shadow-xs text-center">
                  {uploadingImage ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Uploading...
                    </>
                  ) : (
                    <>
                      <PlusCircle size={14} /> Upload Photo
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    disabled={uploadingImage}
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>

                {/* Choose from Media Library */}
                <button
                  type="button"
                  onClick={handleOpenMediaPicker}
                  className="flex items-center justify-center gap-1.5 border border-line bg-sand/40 hover:bg-white text-forest px-3 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-xs"
                >
                  <FolderOpen size={14} /> From Library
                </button>
              </div>

              {/* Or manual URL */}
              <div>
                <span className="text-[11px] text-charcoal/50 block mb-1">Or paste direct image URL:</span>
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setField('image', e.target.value)}
                  placeholder="https://..."
                  className="w-full border border-line p-2 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand bg-white"
                />
              </div>
            </div>
          </section>

          {/* Publishing Meta Details */}
          <section className="bg-white border border-line rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-forest uppercase tracking-wider pb-2 border-b border-line">
              Publishing Details
            </h3>

            {/* Author */}
            <div>
              <FieldLabel>
                <span className="flex items-center gap-1.5">
                  <User size={12} /> Author
                </span>
              </FieldLabel>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setField('author', e.target.value)}
                placeholder="OceanWay Team"
                className="w-full border border-line p-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand bg-white"
              />
            </div>

            {/* Date */}
            <div>
              <FieldLabel>
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={12} /> Publish Date
                </span>
              </FieldLabel>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setField('date', e.target.value)}
                className="w-full border border-line p-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand bg-white"
              />
            </div>

            {/* Read Time */}
            <div>
              <FieldLabel>
                <span className="flex items-center gap-1.5">
                  <Clock size={12} /> Reading Time (Minutes)
                </span>
              </FieldLabel>
              <input
                type="number"
                min={1}
                max={120}
                value={form.readTime}
                onChange={(e) => setField('readTime', Number(e.target.value))}
                className="w-full border border-line p-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand bg-white"
              />
            </div>

            {/* Big Publish Button */}
            <div className="pt-2 border-t border-line">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-brand text-white py-3 rounded-xl font-bold hover:bg-forest transition-colors shadow-sm text-sm disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Publishing...
                  </>
                ) : editingPost ? (
                  'Update Article'
                ) : (
                  'Publish Article'
                )}
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Floating Mobile Sticky Bar (Ensures the user can ALWAYS tap publish on phone) */}
      <div className="fixed bottom-0 left-0 right-0 p-3 bg-white/95 backdrop-blur-md border-t border-line z-30 sm:hidden flex items-center gap-2 shadow-lg">
        <button
          type="button"
          onClick={backToList}
          disabled={saving}
          className="border border-line px-4 py-2.5 rounded-xl text-xs font-bold text-charcoal hover:bg-mist shrink-0"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 bg-brand text-white py-2.5 rounded-xl text-sm font-bold shadow-md hover:bg-forest transition-colors disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Saving...
            </>
          ) : editingPost ? (
            'Update Article'
          ) : (
            'Publish Article'
          )}
        </button>
      </div>

      {/* Media Library Picker Modal */}
      {mediaPickerOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="font-bold text-forest text-base">Select from Media Library</h3>
                <p className="text-xs text-charcoal/60">Tap any photo to set it as this article's cover image</p>
              </div>
              <button
                onClick={() => setMediaPickerOpen(false)}
                className="p-1 text-charcoal/50 hover:text-charcoal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              {loadingMedia ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="animate-spin text-brand" size={32} />
                </div>
              ) : mediaItems.length === 0 ? (
                <div className="text-center py-12 text-xs text-charcoal/50">
                  No images in media library yet. Upload one using the "Upload Photo" button.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {mediaItems.map((item, idx) => (
                    <button
                      key={item._id || idx}
                      type="button"
                      onClick={() => {
                        setField('image', item.url);
                        setMediaPickerOpen(false);
                        setSuccessMsg('Selected image from Media Library!');
                      }}
                      className="group relative aspect-video rounded-xl overflow-hidden border-2 border-line hover:border-brand transition-all text-left bg-sand"
                    >
                      <img
                        src={item.url}
                        alt={item.name || 'Media'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                        Select Photo
                      </div>
                      {item.name && (
                        <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] p-1 truncate">
                          {item.name}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 border-t border-line bg-sand/30 flex justify-end">
              <button
                type="button"
                onClick={() => setMediaPickerOpen(false)}
                className="border border-line px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-mist"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
