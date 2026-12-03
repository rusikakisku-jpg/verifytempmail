import React, { useState, useEffect, useMemo } from 'react';
import DOMPurify from 'dompurify';
import {
  Calendar,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Search,
  Mail,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { handleSpaLinkClick } from './InfoPages';
import { fetchBlogs, fetchBlogBySlug } from '../utils/api';

export const BLOG_POSTS = [];
export const BLOGS_PER_PAGE = 10;

function parsePageFromUrl() {
  if (typeof window === 'undefined') return 1;
  const raw = Number.parseInt(new URLSearchParams(window.location.search).get('page') || '1', 10);
  return Number.isFinite(raw) && raw >= 1 ? raw : 1;
}

function getPaginationItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const items = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      items.push('...');
    }
    items.push(sorted[i]);
  }
  return items;
}

function getInitialBlogState() {
  if (typeof window === 'undefined') return null;
  const payload = window.__VTM_INITIAL_BLOG__;
  return payload && typeof payload === 'object' ? payload : null;
}

export function getBlogPost(slug) {
  const initial = getInitialBlogState();
  if (initial?.article?.slug === slug) return initial.article;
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
  onNavigate,
}) {
  const [localInput, setLocalInput] = useState(searchQuery);

  useEffect(() => {
    setLocalInput(searchQuery);
  }, [searchQuery]);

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
  const initialState = getInitialBlogState();
  const initialPosts = Array.isArray(initialState?.posts) ? initialState.posts : [];

  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(initialPosts.length === 0);
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q') || '';
  });
  const [currentPage, setCurrentPage] = useState(parsePageFromUrl);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setSearchQuery(params.get('q') || '');
      setCurrentPage(parsePageFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchBlogs()
      .then((res) => {
        if (mounted && Array.isArray(res?.posts)) {
          setPosts(res.posts);
        }
      })
      .catch(() => {
        if (mounted) {
          setPosts((prev) => (prev.length > 0 ? prev : BLOG_POSTS));
        }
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
      if (!q) return true;
      return (
        (p.title || '').toLowerCase().includes(q) ||
        stripExcerpt(p).toLowerCase().includes(q)
      );
    });
  }, [posts, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / BLOGS_PER_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * BLOGS_PER_PAGE;
  const paginatedPosts = useMemo(
    () => filtered.slice(startIdx, startIdx + BLOGS_PER_PAGE),
    [filtered, startIdx]
  );
  const paginationItems = useMemo(
    () => getPaginationItems(safePage, totalPages),
    [safePage, totalPages]
  );

  const syncBlogUrl = (nextPage, { push = false } = {}) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (nextPage > 1) {
      url.searchParams.set('page', String(nextPage));
    } else {
      url.searchParams.delete('page');
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl === currentUrl) return;
    if (push) {
      window.history.pushState({}, '', nextUrl);
    } else {
      window.history.replaceState({}, '', nextUrl);
    }
  };

  const handlePageChange = (nextPage) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setCurrentPage(clamped);
    syncBlogUrl(clamped, { push: true });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
    syncBlogUrl(1, { push: false });
  };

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
                  {searchQuery.trim()
                    ? `Search: "${searchQuery.trim()}"`
                    : 'Latest Articles & Guides'}
                </span>
              </h1>
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                >
                  Clear Search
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
                  {searchQuery.trim() ? 'No matching articles found' : 'Articles coming soon'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {searchQuery.trim()
                    ? 'Try clearing your search query.'
                    : 'New guides and articles will appear here once published.'}
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-7">
                  {paginatedPosts.map((post) => (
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

                {totalPages > 1 && (
                  <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Showing {startIdx + 1}–{Math.min(startIdx + BLOGS_PER_PAGE, filtered.length)} of{' '}
                      {filtered.length} articles
                    </p>
                    <nav aria-label="Blog pagination" className="flex items-center gap-1.5 flex-wrap justify-center">
                      <button
                        type="button"
                        onClick={() => handlePageChange(safePage - 1)}
                        disabled={safePage === 1}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-45 disabled:pointer-events-none transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        Previous
                      </button>

                      {paginationItems.map((item, idx) =>
                        item === '...' ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="px-2 py-1 text-xs font-bold text-slate-400 dark:text-slate-500 select-none"
                          >
                            ...
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handlePageChange(item)}
                            aria-current={item === safePage ? 'page' : undefined}
                            className={`min-w-[34px] h-[34px] px-2.5 rounded-lg border text-xs font-bold transition-colors ${
                              item === safePage
                                ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        onClick={() => handlePageChange(safePage + 1)}
                        disabled={safePage === totalPages}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-45 disabled:pointer-events-none transition-colors"
                      >
                        Next
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </nav>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Sidebar */}
          <BlogSidebar
            posts={posts}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            onSearchSubmit={handleSearchChange}
            onNavigate={onNavigate}
          />
        </div>
      </div>
    </section>
  );
}

export function BlogArticlePage({ slug, onNavigate }) {
  const initialState = getInitialBlogState();
  const initialArticle = initialState?.article?.slug === slug ? initialState.article : null;
  const initialAllPosts = Array.isArray(initialState?.posts) ? initialState.posts : [];

  const [post, setPost] = useState(initialArticle);
  const [allPosts, setAllPosts] = useState(initialAllPosts);
  const [loading, setLoading] = useState(!initialArticle);

  useEffect(() => {
    let mounted = true;
    const hydration = getInitialBlogState();
    const hydratedArticle = hydration?.article?.slug === slug ? hydration.article : null;

    setLoading(!hydratedArticle);
    setPost(hydratedArticle);
    if (hydratedArticle?.title) {
      document.title = `${hydratedArticle.title} — Verify TempMail`;
    }

    Promise.allSettled([fetchBlogBySlug(slug), fetchBlogs()]).then(([singleRes, listRes]) => {
      if (!mounted) return;
      if (singleRes.status === 'fulfilled' && singleRes.value?.post) {
        setPost(singleRes.value.post);
        document.title = `${singleRes.value.post.title} — Verify TempMail`;
      } else if (singleRes.status === 'rejected' && singleRes.reason?.status === 404) {
        setPost(null);
      } else {
        setPost((prev) => prev || hydratedArticle || getBlogPost(slug));
      }

      if (listRes.status === 'fulfilled' && Array.isArray(listRes.value?.posts)) {
        setAllPosts(listRes.value.posts);
      } else if (listRes.status === 'rejected') {
        setAllPosts((prev) => (prev.length > 0 ? prev : BLOG_POSTS));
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

  return (
    <section className="py-4 sm:py-6 pb-12">
      <div className="w-[min(96%,1160px)] mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-5 sm:px-6 sm:py-7 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
          {/* Left Main Article Column */}
          <div className="min-w-0">
            {/* Breadcrumbs: Home / Blog / Article */}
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
                {post.title}
              </span>
            </nav>

            <article>
              {/* Article Header */}
              <header className="pb-4 border-b border-slate-200 dark:border-slate-800">
                <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 dark:text-white leading-snug mb-3">
                  {post.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-[13px] text-slate-500 dark:text-slate-400">
                  <span>by {post.author || 'Mangal'}</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatPortalDate(post)}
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
            </article>
          </div>

          {/* Right Sidebar */}
          <BlogSidebar posts={allPosts} onNavigate={onNavigate} />
        </div>
      </div>
    </section>
  );
}
