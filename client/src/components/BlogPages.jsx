import React, { useState, useEffect, useMemo } from 'react';
import DOMPurify from 'dompurify';
import {
  Calendar,
  Clock,
  BookOpen,
  Share2,
  Check,
  CheckCircle2,
  Lightbulb,
  Search,
  Mail,
  Send,
} from 'lucide-react';
import { handleSpaLinkClick } from './InfoPages';
import { fetchBlogs, fetchBlogBySlug } from '../utils/api';

export const BLOG_POSTS = [
  {
    slug: 'how-temporary-email-protects-your-privacy',
    title: 'How Temporary Email Protects Your Primary Inbox From Data Breaches & Spam',
    excerpt:
      'Every time you enter your personal email on an unfamiliar website, it risks being sold or leaked. Learn how disposable addresses isolate your real identity.',
    category: 'Privacy',
    readTime: '5 min read',
    date: '2026-11-24',
    publishedAt: '2026-11-24T10:00:00.000Z',
    featured: true,
    author: 'Mangal',
    takeaways: [
      'Your personal email address is often used as a cross-site identifier by data brokers and advertisers.',
      'Disposable addresses isolate one-time sign-ups, free trials, and downloads from your primary mailbox.',
      'Rotating to a fresh temporary address stops follow-up marketing sequences permanently.',
    ],
    sections: [
      {
        heading: 'Why Your Personal Email Is More Sensitive Than You Think',
        paragraphs: [
          'Most people treat their email address like public contact information, typing it into dozens of online stores, coupon popups, SaaS trials, and Wi-Fi login portals every year. Unlike a password, your primary email address rarely changes—making it a permanent identifier across the web.',
          'When even one small website suffers a database leak or sells its subscriber list to third-party brokers, your real inbox immediately begins receiving spam, phishing lures, and automated credential-stuffing attempts.',
        ],
      },
      {
        heading: 'Creating a Firewall Between Sign-Ups and Your Real Identity',
        paragraphs: [
          'Using a disposable address from Verify TempMail puts a clean buffer between untrusted forms and your personal inbox. You can still confirm registrations, download gated resources, and receive verification codes within seconds without exposing where you actually read private mail.',
        ],
        bullets: [
          'Keep promotional newsletters and automated drip campaigns out of your main inbox.',
          'Prevent unrelated websites from linking your activity across leaked marketing databases.',
          'Avoid tedious unsubscribe links that often confirm your address is active to spammers.',
        ],
      },
      {
        heading: 'Best Practices for Safe Disposable Email Usage',
        paragraphs: [
          'Disposable email works best for low-trust or short-term interactions. Whenever a registration is purely temporary—such as testing a new tool, reading a gated guide, or joining a one-time webinar—generate a fresh address and retire it as soon as you finish.',
        ],
        tip: 'Never use a temporary inbox for banking, healthcare, government portals, or long-term accounts that require future password recovery.',
      },
    ],
  },
  {
    slug: 'email-tracking-pixels-explained',
    title: 'Email Tracking Pixels Explained: How Marketers Track Opens & How We Protect You',
    excerpt:
      'Hidden 1x1 remote images reveal your IP address, device type, and exact open time. Discover how invisible email tracking works and how to avoid it.',
    category: 'Security',
    readTime: '6 min read',
    date: '2026-11-18',
    publishedAt: '2026-11-18T10:00:00.000Z',
    author: 'Mangal',
    sections: [
      {
        heading: 'What Is an Email Tracking Pixel?',
        paragraphs: [
          'A tracking pixel is a tiny transparent image—usually just 1×1 pixel—hidden inside the HTML layout of a newsletter or promotional email. Each recipient is given a unique image URL containing an encoded tracking ID.',
        ],
      },
      {
        heading: 'Why Unknown HTML Emails Also Carry Browser Risks',
        paragraphs: [
          'Beyond tracking pixels, poorly filtered HTML emails can contain malicious JavaScript, hidden iframes, or deceptive link styling.',
        ],
      },
    ],
  },
  {
    slug: 'instant-otp-verification-without-personal-email',
    title: 'How Automatic OTP Extraction Speeds Up Verification Safely',
    excerpt:
      'Stop digging through long HTML marketing templates to find a 6-digit code. See how instant OTP parsing surfaces codes in one click.',
    category: 'Guides',
    readTime: '4 min read',
    date: '2026-11-12',
    publishedAt: '2026-11-12T10:00:00.000Z',
    author: 'Mangal',
    sections: [
      {
        heading: 'Instant OTP Badges & Verification Links',
        paragraphs: [
          'Verify TempMail automatically scans incoming subject lines and message bodies for numeric passcodes and activation URLs.',
        ],
      },
    ],
  },
  {
    slug: 'automating-qa-signup-tests-with-temp-mail-api',
    title: 'How Software Teams Test Email Sign-Ups Without Polluting Real Inboxes',
    excerpt:
      'Learn how QA engineers isolate test registrations, check verification flows, and validate OTP delivery across staging environments.',
    category: 'Guides',
    readTime: '5 min read',
    date: '2026-11-05',
    publishedAt: '2026-11-05T10:00:00.000Z',
    author: 'Mangal',
    sections: [
      {
        heading: 'Isolated Mailboxes for Every Test Run',
        paragraphs: [
          'Generating a fresh temporary address for each test session guarantees clean delivery, isolated OTP codes, and fast verification.',
        ],
      },
    ],
  },
  {
    slug: 'disposable-email-vs-email-aliases',
    title: 'Disposable Email vs. Email Aliases: Which One Should You Use?',
    excerpt:
      'Not sure whether you need a throwaway inbox or a forwarding alias? Compare both approaches for everyday online privacy.',
    category: 'Privacy',
    readTime: '4 min read',
    date: '2026-10-29',
    publishedAt: '2026-10-29T10:00:00.000Z',
    author: 'Mangal',
    sections: [
      {
        heading: 'When Disposable Email Is the Right Choice',
        paragraphs: [
          'If you only need to unlock a single download, connect to public Wi-Fi, or preview a free trial, a disposable inbox gives you an instant throwaway address.',
        ],
      },
    ],
  },
];

export function getBlogPost(slug) {
  return BLOG_POSTS.find((p) => p.slug === slug) || null;
}

function formatPortalDate(post) {
  const raw = post?.publishedAt || post?.createdAt || post?.date;
  if (!raw) return '2026-11-01';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(raw))) return raw;
  try {
    return new Date(raw).toISOString().split('T')[0];
  } catch {
    return '2026-11-01';
  }
}

function stripExcerpt(post) {
  if (post?.excerpt) return post.excerpt;
  return String(post?.contentHtml || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 170);
}

function BlogSidebar({
  posts = [],
  searchQuery = '',
  onSearchChange = null,
  onSearchSubmit = null,
  activeCategory = 'All',
  onSelectCategory = null,
  onNavigate,
}) {
  const [localInput, setLocalInput] = useState(searchQuery);

  useEffect(() => {
    setLocalInput(searchQuery);
  }, [searchQuery]);

  const categories = useMemo(() => {
    const counts = new Map();
    for (const p of posts) {
      const cat = p.category || 'Guides';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [posts]);

  const recentPosts = posts.slice(0, 5);

  const goToBlogFiltered = (queryText = '') => {
    const q = String(queryText || '').trim();
    const fullUrl = q ? `/blog?q=${encodeURIComponent(q)}` : '/blog';
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', fullUrl);
    }
    onNavigate?.('/blog');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(localInput);
    } else {
      goToBlogFiltered(localInput);
    }
  };

  return (
    <aside className="space-y-7">
      {/* Top Gradient CTA Button */}
      <div>
        <a
          href="/"
          onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
          className="flex items-center justify-center gap-2.5 w-full py-3.5 px-5 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-[15px] font-bold shadow-[0_4px_12px_rgba(37,99,235,0.25)] transition-all"
        >
          <Mail className="w-5 h-5" />
          <span>Open Instant Temp Inbox</span>
        </a>
      </div>

      {/* Search Widget */}
      <div>
        <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white mb-3.5">
          Search
        </h3>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="search"
            value={localInput}
            onChange={(e) => {
              setLocalInput(e.target.value);
              if (onSearchChange) onSearchChange(e.target.value);
            }}
            placeholder="Search articles..."
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            aria-label="Submit Search"
            className="px-4 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-bold flex items-center justify-center shrink-0 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Categories Widget */}
      {categories.length > 0 && (
        <div>
          <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white mb-3">
            Categories
          </h3>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            <li className="py-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  if (onSelectCategory) onSelectCategory('All');
                  else onNavigate?.('/blog');
                }}
                className={`text-[13px] font-semibold transition-colors ${
                  activeCategory === 'All'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-700 dark:text-slate-300 hover:text-blue-600'
                }`}
              >
                All Articles
              </button>
              <span className="text-xs font-mono text-slate-400">{posts.length}</span>
            </li>
            {categories.map((cat) => (
              <li key={cat.name} className="py-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    if (onSelectCategory) onSelectCategory(cat.name);
                    else goToBlogFiltered(cat.name);
                  }}
                  className={`text-[13px] font-semibold transition-colors ${
                    activeCategory === cat.name
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-700 dark:text-slate-300 hover:text-blue-600'
                  }`}
                >
                  {cat.name}
                </button>
                <span className="text-xs font-mono text-slate-400">{cat.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recent Posts Widget */}
      {recentPosts.length > 0 && (
        <div>
          <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white mb-4">
            Recent Posts
          </h3>
          <ul className="flex flex-col gap-3.5">
            {recentPosts.map((rp) => (
              <li key={rp.slug} className="flex items-center gap-3">
                <a
                  href={`/blog/${rp.slug}`}
                  onClick={(e) => handleSpaLinkClick(e, `/blog/${rp.slug}`, onNavigate)}
                  className="shrink-0 block"
                >
                  {rp.coverImage ? (
                    <img
                      src={rp.coverImage}
                      alt={rp.title}
                      loading="lazy"
                      className="w-20 h-[55px] object-cover rounded border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <div className="w-20 h-[55px] rounded border border-blue-200/80 dark:border-slate-700 bg-gradient-to-br from-blue-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <BookOpen className="w-5 h-5" />
                    </div>
                  )}
                </a>
                <div className="min-w-0 flex-1">
                  <a
                    href={`/blog/${rp.slug}`}
                    onClick={(e) => handleSpaLinkClick(e, `/blog/${rp.slug}`, onNavigate)}
                    className="block text-[13px] font-bold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 leading-snug line-clamp-2 transition-colors"
                  >
                    {rp.title}
                  </a>
                  <span className="block text-[11px] text-slate-400 mt-1">
                    {formatPortalDate(rp)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}

export function BlogIndexPage({ onNavigate }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q') || '';
  });
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    let mounted = true;
    fetchBlogs()
      .then((res) => {
        if (mounted && Array.isArray(res?.posts)) {
          setPosts(res.posts);
        }
      })
      .catch(() => {
        if (mounted) setPosts(BLOG_POSTS);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeCategory !== 'All' && (p.category || 'Guides') !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        (p.title || '').toLowerCase().includes(q) ||
        stripExcerpt(p).toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });
  }, [posts, activeCategory, searchQuery]);

  return (
    <section className="py-4 sm:py-6 pb-12">
      <div className="w-[min(96%,1160px)] mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-5 sm:px-6 sm:py-7 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
          {/* Main Left Column */}
          <div className="min-w-0">
            {/* Breadcrumb: Home / Blog */}
            <nav
              aria-label="Breadcrumb"
              className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              <a
                href="/"
                onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Home
              </a>
              <span>/</span>
              <span className="font-bold text-slate-900 dark:text-white">Blog</span>
            </nav>

            {/* Section Header Bar (blue accent vertical bar matching portal layout) */}
            <div className="mb-6 pb-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <h1 className="text-[17px] sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
                <span className="inline-block w-1 h-[18px] rounded-sm bg-blue-600 shrink-0" />
                <span>
                  {activeCategory !== 'All'
                    ? `${activeCategory} Articles`
                    : searchQuery.trim()
                    ? `Search: "${searchQuery.trim()}"`
                    : 'Latest Articles & Guides'}
                </span>
              </h1>
              {(activeCategory !== 'All' || searchQuery.trim()) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchQuery('');
                  }}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                >
                  Reset Filter
                </button>
              )}
            </div>

            {/* Article Entries List */}
            {loading && posts.length === 0 ? (
              <div className="flex flex-col gap-7">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-44 rounded-lg bg-slate-100 dark:bg-slate-800/60 animate-pulse"
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  No matching articles found
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Try clearing your search or selecting another category.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-7">
                {filtered.map((post) => (
                  <article
                    key={post.slug}
                    className="flex flex-col gap-3.5 pb-6 border-b border-slate-200 dark:border-slate-800 last:border-b-0 last:pb-0"
                  >
                    {post.coverImage && (
                      <a
                        href={`/blog/${post.slug}`}
                        onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                        className="block w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-950"
                      >
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          loading="lazy"
                          className="w-full max-h-[340px] object-cover rounded-lg block"
                        />
                      </a>
                    )}

                    <div>
                      <div className="mb-1.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveCategory(post.category || 'Guides')}
                          className="text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider hover:underline"
                        >
                          {post.category || 'Guides'}
                        </button>
                      </div>

                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug mb-1.5">
                        <a
                          href={`/blog/${post.slug}`}
                          onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                          className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {post.title}
                        </a>
                      </h2>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                        <span>by {post.author || 'Mangal'}</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatPortalDate(post)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {post.readTime}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-3">
                        {stripExcerpt(post)}
                      </p>

                      <a
                        href={`/blog/${post.slug}`}
                        onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                        className="inline-block text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Read More →
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <BlogSidebar
            posts={posts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearchSubmit={(val) => setSearchQuery(val)}
            activeCategory={activeCategory}
            onSelectCategory={(cat) => setActiveCategory(cat)}
            onNavigate={onNavigate}
          />
        </div>
      </div>
    </section>
  );
}

export function BlogArticlePage({ slug, onNavigate }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [post, setPost] = useState(null);
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setPost(null);

    Promise.allSettled([fetchBlogBySlug(slug), fetchBlogs()]).then(([singleRes, listRes]) => {
      if (!mounted) return;
      if (singleRes.status === 'fulfilled' && singleRes.value?.post) {
        setPost(singleRes.value.post);
        document.title = `${singleRes.value.post.title} — Verify TempMail`;
      } else if (singleRes.status === 'rejected' && singleRes.reason?.status === 404) {
        setPost(null);
      } else {
        setPost(getBlogPost(slug));
      }

      if (listRes.status === 'fulfilled' && Array.isArray(listRes.value?.posts)) {
        setAllPosts(listRes.value.posts);
      } else if (listRes.status === 'rejected') {
        setAllPosts(BLOG_POSTS);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [slug]);

  const cleanHtml = useMemo(
    () => (post?.contentHtml ? DOMPurify.sanitize(post.contentHtml) : ''),
    [post?.contentHtml]
  );

  if (loading && !post) {
    return (
      <section className="py-4 sm:py-6 pb-12">
        <div className="w-[min(96%,1160px)] mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
          <div className="h-96 bg-slate-100 dark:bg-slate-800/60 rounded-lg animate-pulse" />
        </div>
      </section>
    );
  }

  if (!post) {
    return <BlogIndexPage onNavigate={onNavigate} />;
  }

  const shareUrl =
    typeof window !== 'undefined' ? window.location.href : `https://verifytempmail.com/blog/${post.slug}`;
  const shareText = encodeURIComponent(`${post.title} ${shareUrl}`);
  const waShareUrl = `https://wa.me/?text=${shareText}`;
  const tgShareUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`;

  const handleShareCopy = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <section className="py-4 sm:py-6 pb-12">
      <div className="w-[min(96%,1160px)] mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-5 sm:px-6 sm:py-7 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
          {/* Left Main Article Column */}
          <div className="min-w-0">
            {/* Breadcrumbs: Home / Blog / Category */}
            <nav
              aria-label="Breadcrumb"
              className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              <a
                href="/"
                onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Home
              </a>
              <span>/</span>
              <a
                href="/blog"
                onClick={(e) => handleSpaLinkClick(e, '/blog', onNavigate)}
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Blog
              </a>
              <span>/</span>
              <span className="font-bold text-slate-900 dark:text-white truncate max-w-[260px]">
                {post.category || 'Guides'}
              </span>
            </nav>

            <article>
              {/* Article Header */}
              <header className="pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="mb-2">
                  <a
                    href={`/blog?q=${encodeURIComponent(post.category || 'Guides')}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const q = post.category || 'Guides';
                      window.history.pushState({}, '', `/blog?q=${encodeURIComponent(q)}`);
                      onNavigate?.('/blog');
                    }}
                    className="text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider hover:underline"
                  >
                    {post.category || 'Guides'}
                  </a>
                </div>

                <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 dark:text-white leading-snug mb-3">
                  {post.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-[13px] text-slate-500 dark:text-slate-400">
                  <span>by {post.author || 'Mangal'}</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatPortalDate(post)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readTime}
                  </span>
                </div>
              </header>

              {/* Cover Image */}
              {post.coverImage && (
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full max-h-[420px] object-contain rounded mt-4 mb-6 block bg-slate-50 dark:bg-slate-950"
                />
              )}

              {/* Article Content */}
              <div className="mt-5">
                {post.takeaways?.length > 0 && (
                  <div className="mb-6 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 p-4 sm:p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-2.5">
                      Key Takeaways
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {post.takeaways.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {cleanHtml ? (
                  <div
                    className="blog-prose"
                    dangerouslySetInnerHTML={{ __html: cleanHtml }}
                  />
                ) : (
                  <div className="blog-prose space-y-6">
                    {(post.sections || []).map((sec) => (
                      <section key={sec.heading}>
                        <h2>{sec.heading}</h2>
                        {sec.paragraphs?.map((para, pIdx) => (
                          <p key={pIdx}>{para}</p>
                        ))}
                        {sec.bullets && (
                          <ul>
                            {sec.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                        {sec.tip && (
                          <blockquote>
                            <strong>Important Note: </strong>
                            {sec.tip}
                          </blockquote>
                        )}
                      </section>
                    ))}
                  </div>
                )}
              </div>

              {/* Share Bar (WhatsApp, Telegram, Copy Link) */}
              <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
                <span className="text-[13px] font-bold text-slate-900 dark:text-white mr-1">
                  Share this article:
                </span>
                <a
                  href={waShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#25D366] hover:opacity-90 text-white text-xs font-bold transition-opacity"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <a
                  href={tgShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#229ED9] hover:opacity-90 text-white text-xs font-bold transition-opacity"
                >
                  <Send className="w-3.5 h-3.5" />
                  Telegram
                </a>
                <button
                  type="button"
                  onClick={handleShareCopy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </article>
          </div>

          {/* Right Sidebar */}
          <BlogSidebar posts={allPosts} onNavigate={onNavigate} />
        </div>
      </div>
    </section>
  );
}
