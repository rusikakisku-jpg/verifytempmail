import React, { useState, useEffect, useMemo } from 'react';
import DOMPurify from 'dompurify';
import {
  ArrowLeft,
  Calendar,
  Clock,
  ArrowRight,
  BookOpen,
  Tag,
  Share2,
  Check,
  CheckCircle2,
  Lightbulb,
  User,
  Search,
  Sparkles,
  List,
  ShieldCheck,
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
    date: 'November 24, 2026',
    publishedAt: '2026-11-24T10:00:00.000Z',
    featured: true,
    author: 'Verify TempMail Editorial',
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
    date: 'November 18, 2026',
    publishedAt: '2026-11-18T10:00:00.000Z',
    author: 'Verify TempMail Editorial',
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
    date: 'November 12, 2026',
    publishedAt: '2026-11-12T10:00:00.000Z',
    author: 'Verify TempMail Editorial',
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
    date: 'November 5, 2026',
    publishedAt: '2026-11-05T10:00:00.000Z',
    author: 'Verify TempMail Editorial',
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
    date: 'October 29, 2026',
    publishedAt: '2026-10-29T10:00:00.000Z',
    author: 'Verify TempMail Editorial',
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

const CATEGORY_ACCENTS = {
  Privacy: 'from-teal-500/20 via-emerald-500/10 to-cyan-500/15 text-teal-700 dark:text-teal-300 border-teal-500/25',
  Security: 'from-rose-500/15 via-amber-500/10 to-orange-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
  Guides: 'from-indigo-500/15 via-blue-500/10 to-cyan-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  Updates: 'from-violet-500/15 via-purple-500/10 to-indigo-500/15 text-violet-700 dark:text-violet-300 border-violet-500/25',
  Engineering: 'from-sky-500/15 via-cyan-500/10 to-emerald-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25',
};

function formatPostDate(post) {
  if (post.date) return post.date;
  const raw = post.publishedAt || post.createdAt;
  if (!raw) return 'Recent';
  try {
    return new Date(raw).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

function buildHtmlWithHeadingIds(rawHtml = '') {
  const clean = DOMPurify.sanitize(rawHtml || '');
  if (typeof window === 'undefined' || !clean) {
    return { html: clean, headings: [] };
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(clean, 'text/html');
    const headings = [];
    const nodes = doc.body.querySelectorAll('h2');
    nodes.forEach((el, idx) => {
      const text = (el.textContent || '').trim();
      if (!text) return;
      const slugId =
        text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `section-${idx + 1}`;
      el.setAttribute('id', `${slugId}-${idx + 1}`);
      headings.push({ id: `${slugId}-${idx + 1}`, text });
    });
    return { html: doc.body.innerHTML, headings };
  } catch {
    return { html: clean, headings: [] };
  }
}

export function BlogIndexPage({ onNavigate }) {
  const [posts, setPosts] = useState(BLOG_POSTS);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchBlogs()
      .then((res) => {
        if (mounted && Array.isArray(res?.posts) && res.posts.length > 0) {
          setPosts(res.posts);
        } else if (mounted && Array.isArray(res?.posts)) {
          setPosts(res.posts);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const counts = new Map();
    for (const p of posts) {
      const cat = p.category || 'Guides';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return [{ name: 'All', count: posts.length }].concat(
      Array.from(counts.entries()).map(([name, count]) => ({ name, count }))
    );
  }, [posts]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesCat = activeCategory === 'All' || (p.category || 'Guides') === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });
  }, [posts, activeCategory, searchQuery]);

  const showSpotlight = !searchQuery.trim() && activeCategory === 'All' && filtered.length > 0;
  const featuredPost = showSpotlight
    ? filtered.find((p) => p.featured) || filtered[0]
    : null;
  const gridPosts = featuredPost
    ? filtered.filter((p) => p.slug !== featuredPost.slug)
    : filtered;

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Nav Row */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-500" />
            <span>Back to Inbox</span>
          </a>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            <a href="/" onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)} className="hover:text-indigo-500">
              Home
            </a>{' '}
            / <strong className="text-slate-900 dark:text-white">Blog</strong>
          </span>
        </div>

        {/* Hero Editorial Header + Search */}
        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 mb-8 shadow-sm relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Verify TempMail Editorial</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                Privacy, Email Security &amp; Developer Guides
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                In-depth articles on protecting your primary inbox from spam, blocking tracking pixels, and automating OTP verification safely.
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full lg:w-72 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="relative mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setActiveCategory(cat.name)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeCategory === cat.name
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.2 rounded ${
                    activeCategory === cat.name
                      ? 'bg-white/20 text-white'
                      : 'text-slate-400'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Featured Article Spotlight */}
        {featuredPost && (
          <article className="group mb-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-500/40 transition-all grid grid-cols-1 lg:grid-cols-12">
            <a
              href={`/blog/${featuredPost.slug}`}
              onClick={(e) => handleSpaLinkClick(e, `/blog/${featuredPost.slug}`, onNavigate)}
              className="lg:col-span-5 relative min-h-[220px] lg:min-h-[300px] bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center overflow-hidden"
            >
              {featuredPost.coverImage ? (
                <img
                  src={featuredPost.coverImage}
                  alt={featuredPost.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="p-8 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-teal-300">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-teal-300">
                    Featured Guide
                  </p>
                  <p className="text-xs text-slate-300 max-w-xs mx-auto">
                    {featuredPost.category} • {featuredPost.readTime}
                  </p>
                </div>
              )}
              <span className="absolute top-4 left-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold uppercase tracking-wide shadow">
                <Sparkles className="w-3 h-3" /> Featured
              </span>
            </a>

            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs mb-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold">
                    <Tag className="w-3 h-3" />
                    {featuredPost.category}
                  </span>
                  <span className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatPostDate(featuredPost)}
                  </span>
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {featuredPost.readTime}
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  <a
                    href={`/blog/${featuredPost.slug}`}
                    onClick={(e) => handleSpaLinkClick(e, `/blog/${featuredPost.slug}`, onNavigate)}
                  >
                    {featuredPost.title}
                  </a>
                </h2>

                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                  {featuredPost.excerpt}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="w-7 h-7 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {featuredPost.author}
                  </span>
                </div>

                <a
                  href={`/blog/${featuredPost.slug}`}
                  onClick={(e) => handleSpaLinkClick(e, `/blog/${featuredPost.slug}`, onNavigate)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                >
                  Read Full Article
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </article>
        )}

        {/* Articles Grid */}
        {loading && posts.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
            <BookOpen className="w-9 h-9 text-slate-400 mx-auto mb-3" />
            <p className="font-bold text-slate-700 dark:text-slate-200">No matching articles found</p>
            <p className="text-xs text-slate-400 mt-1">
              Try clearing your search filter or picking another category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridPosts.map((post) => {
              const accentClass =
                CATEGORY_ACCENTS[post.category] || CATEGORY_ACCENTS.Guides;
              return (
                <article
                  key={post.slug}
                  className="group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between hover:border-indigo-500/40 transition-all shadow-sm hover:shadow-md"
                >
                  <div>
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                      className="block"
                    >
                      {post.coverImage ? (
                        <div className="h-44 overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      ) : (
                        <div
                          className={`h-24 px-5 flex items-center justify-between bg-gradient-to-br border-b ${accentClass}`}
                        >
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
                            <Tag className="w-3.5 h-3.5" />
                            {post.category}
                          </span>
                          <span className="text-xs font-semibold opacity-80 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {post.readTime}
                          </span>
                        </div>
                      )}
                    </a>

                    <div className="p-6 pb-4">
                      {post.coverImage && (
                        <div className="flex items-center justify-between gap-2 text-xs mb-3">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold">
                            <Tag className="w-3 h-3" />
                            {post.category}
                          </span>
                          <span className="text-slate-400 font-medium">{post.readTime}</span>
                        </div>
                      )}

                      <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        <a
                          href={`/blog/${post.slug}`}
                          onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                        >
                          {post.title}
                        </a>
                      </h2>

                      <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatPostDate(post)}
                    </span>
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                      className="inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Read Article
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function BlogArticlePage({ slug, onNavigate }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [post, setPost] = useState(() => getBlogPost(slug));
  const [allPosts, setAllPosts] = useState(BLOG_POSTS);
  const [loading, setLoading] = useState(!getBlogPost(slug));
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    let mounted = true;
    const localFallback = getBlogPost(slug);
    if (localFallback) setPost(localFallback);
    else setLoading(true);

    Promise.allSettled([fetchBlogBySlug(slug), fetchBlogs()]).then(([singleRes, listRes]) => {
      if (!mounted) return;
      if (singleRes.status === 'fulfilled' && singleRes.value?.post) {
        setPost(singleRes.value.post);
        document.title = `${singleRes.value.post.title} — Verify TempMail`;
      }
      if (listRes.status === 'fulfilled' && Array.isArray(listRes.value?.posts) && listRes.value.posts.length > 0) {
        setAllPosts(listRes.value.posts);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
      setReadProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const parsedRichContent = useMemo(
    () => (post?.contentHtml ? buildHtmlWithHeadingIds(post.contentHtml) : { html: '', headings: [] }),
    [post?.contentHtml]
  );

  if (loading && !post) {
    return (
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="h-10 w-36 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-96 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        </div>
      </section>
    );
  }

  if (!post) {
    return <BlogIndexPage onNavigate={onNavigate} />;
  }

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const tocHeadings =
    parsedRichContent.headings.length > 0
      ? parsedRichContent.headings
      : (post.sections || []).map((s, idx) => ({ id: `sec-${idx + 1}`, text: s.heading }));

  const handleShareCopy = () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <section className="pb-14 pt-6 sm:pt-10 relative">
      {/* Top Scroll Reading Progress */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-indigo-600 via-teal-500 to-emerald-500 transition-[width] duration-100"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Navigation Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/blog"
            onClick={(e) => handleSpaLinkClick(e, '/blog', onNavigate)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-500" />
            <span>Back to Blog</span>
          </a>

          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            <a href="/" onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)} className="hover:text-indigo-500">
              Home
            </a>{' '}
            /{' '}
            <a href="/blog" onClick={(e) => handleSpaLinkClick(e, '/blog', onNavigate)} className="hover:text-indigo-500">
              Blog
            </a>{' '}
            / <span className="text-slate-800 dark:text-slate-200">{post.category}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Article Column */}
          <article className="lg:col-span-8 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            {/* Article Header */}
            <header className="px-6 sm:px-10 py-8 sm:py-10 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatPostDate(post)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readTime}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleShareCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
                </button>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-[1.2] tracking-tight">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="mt-4 text-sm sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                  {post.excerpt}
                </p>
              )}

              <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white leading-none">{post.author}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Privacy &amp; Security Research</p>
                </div>
              </div>
            </header>

            {/* Optional Cover Image */}
            {post.coverImage && (
              <div className="bg-slate-100 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 max-h-[380px] overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Article Body */}
            <div className="px-6 sm:px-10 py-8 space-y-6">
              {post.takeaways?.length > 0 && (
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3">
                    Key Takeaways
                  </p>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {post.takeaways.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {parsedRichContent.html ? (
                <div
                  className="blog-prose"
                  dangerouslySetInnerHTML={{ __html: parsedRichContent.html }}
                />
              ) : (
                <div className="space-y-8 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {(post.sections || []).map((sec, idx) => (
                    <section key={sec.heading} id={`sec-${idx + 1}`} className="space-y-3.5 scroll-mt-24">
                      <h2 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                        {sec.heading}
                      </h2>
                      {sec.paragraphs?.map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))}
                      {sec.bullets && (
                        <ul className="space-y-2 pl-1 pt-1">
                          {sec.bullets.map((b) => (
                            <li key={b} className="flex items-start gap-2.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2.5 shrink-0" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sec.tip && (
                        <div className="mt-4 p-4 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                          <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="font-bold">Important Note: </strong>
                            {sec.tip}
                          </div>
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              )}

              {/* Bottom Action CTA */}
              <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    Protect your real inbox right now
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    Generate a free disposable email address instantly with zero registration.
                  </p>
                </div>
                <a
                  href="/"
                  onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shrink-0 shadow-sm"
                >
                  Open Temp Inbox
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </article>

          {/* Sticky Right Sidebar: Table of Contents + Quick Inbox Card */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            {tocHeadings.length > 0 && (
              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                  <List className="w-3.5 h-3.5 text-indigo-500" />
                  On This Page
                </p>
                <nav className="space-y-2">
                  {tocHeadings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        const target = document.getElementById(h.id);
                        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="block text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 leading-snug transition-colors"
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-teal-300">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base">Need a Disposable Inbox?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Get an instant temporary email with live OTP detection and zero sign-up.
              </p>
              <a
                href="/"
                onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-extrabold transition-colors"
              >
                Generate Temp Email
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </aside>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="mt-12">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Continue Reading
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((r) => (
                <a
                  key={r.slug}
                  href={`/blog/${r.slug}`}
                  onClick={(e) => handleSpaLinkClick(e, `/blog/${r.slug}`, onNavigate)}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/40 transition-colors shadow-sm"
                >
                  <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">
                    {r.category} • {r.readTime}
                  </span>
                  <p className="mt-1.5 font-bold text-sm text-slate-900 dark:text-white leading-snug">
                    {r.title}
                  </p>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
