const BLOGS_PER_PAGE = 10;

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function formatDate(post) {
  const raw = post?.publishedAt || post?.createdAt || post?.date;
  if (!raw) return '2026-11-01';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(raw))) return String(raw);
  try {
    return new Date(raw).toISOString().split('T')[0];
  } catch {
    return '2026-11-01';
  }
}

function stripExcerpt(post, maxLen = 170) {
  if (post?.excerpt && String(post.excerpt).trim()) {
    return String(post.excerpt).trim();
  }
  return String(post?.contentHtml || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function toSummaryPost(post) {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: stripExcerpt(post, 240),
    category: post.category || 'Guides',
    coverImage: post.coverImage || '',
    author: post.author || 'Mangal',
    readTime: post.readTime || '4 min read',
    featured: Boolean(post.featured),
    status: post.status || 'published',
    publishedAt: post.publishedAt,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

function resolveAbsoluteUrl(origin, pathOrUrl) {
  const val = String(pathOrUrl || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  if (val.startsWith('/')) return `${origin}${val}`;
  return `${origin}/${val}`;
}

function renderSsrIndexMarkup({ posts, queryText, pageNum }) {
  const q = String(queryText || '').trim().toLowerCase();
  const filtered = q
    ? posts.filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          stripExcerpt(p).toLowerCase().includes(q)
      )
    : posts;

  const totalPages = Math.max(1, Math.ceil(filtered.length / BLOGS_PER_PAGE));
  const safePage = Math.min(Math.max(1, pageNum), totalPages);
  const startIdx = (safePage - 1) * BLOGS_PER_PAGE;
  const pagePosts = filtered.slice(startIdx, startIdx + BLOGS_PER_PAGE);

  const cardsHtml =
    pagePosts.length > 0
      ? pagePosts
          .map((post) => {
            const excerpt = stripExcerpt(post);
            const dateStr = formatDate(post);
            const cover = post.coverImage
              ? `<a href="/blog/${escapeHtml(post.slug)}"><img src="${escapeHtml(
                  post.coverImage
                )}" alt="${escapeHtml(post.title)}" loading="lazy" /></a>`
              : '';
            return `<article>
  ${cover}
  <h2><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h2>
  <p>by ${escapeHtml(post.author || 'Mangal')} &bull; ${escapeHtml(dateStr)}</p>
  <p>${escapeHtml(excerpt)}</p>
  <a href="/blog/${escapeHtml(post.slug)}">Read More &rarr;</a>
</article>`;
          })
          .join('\n')
      : '<p>Articles coming soon — New guides and articles will appear here once published.</p>';

  const paginationLinks =
    totalPages > 1
      ? `<nav aria-label="Blog pagination">${Array.from({ length: totalPages }, (_, i) => i + 1)
          .map((p) => `<a href="/blog${p > 1 ? `?page=${p}` : ''}">Page ${p}</a>`)
          .join(' ')}</nav>`
      : '';

  return `<main class="max-w-5xl mx-auto px-4 py-8">
  <nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>Blog</span></nav>
  <h1>${q ? `Search: ${escapeHtml(queryText.trim())}` : 'Latest Articles & Guides'}</h1>
  <section>${cardsHtml}</section>
  ${paginationLinks}
</main>`;
}

function renderSsrArticleMarkup({ post, recentPosts }) {
  const dateStr = formatDate(post);
  const cover = post.coverImage
    ? `<img src="${escapeHtml(post.coverImage)}" alt="${escapeHtml(post.title)}" />`
    : '';
  const recentHtml =
    recentPosts.length > 0
      ? `<aside>
  <h3>Recent Posts</h3>
  <ul>${recentPosts
    .slice(0, 5)
    .map(
      (rp) =>
        `<li><a href="/blog/${escapeHtml(rp.slug)}">${escapeHtml(rp.title)}</a></li>`
    )
    .join('')}</ul>
</aside>`
      : '';

  return `<main class="max-w-5xl mx-auto px-4 py-8">
  <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog">Blog</a> / <span>${escapeHtml(
    post.title
  )}</span></nav>
  <article>
    <header>
      <h1>${escapeHtml(post.title)}</h1>
      <p>by ${escapeHtml(post.author || 'Mangal')} &bull; ${escapeHtml(dateStr)}</p>
    </header>
    ${cover}
    <div>${post.contentHtml || ''}</div>
  </article>
  ${recentHtml}
</main>`;
}

export function buildBlogSsrHtml({
  baseHtml,
  origin,
  pathname,
  search = '',
  posts = [],
  articlePost = null,
}) {
  const summaryPosts = (Array.isArray(posts) ? posts : []).map(toSummaryPost);
  const params = new URLSearchParams(search || '');
  const rawPage = Number.parseInt(params.get('page') || '1', 10);
  const pageNum = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const queryText = params.get('q') || '';

  const isArticle = Boolean(articlePost && articlePost.slug);
  const cleanPath = isArticle ? `/blog/${articlePost.slug}` : '/blog';
  const canonicalUrl =
    !isArticle && pageNum > 1 ? `${origin}/blog?page=${pageNum}` : `${origin}${cleanPath}`;

  const pageTitle = isArticle
    ? `${articlePost.title} — Verify TempMail`
    : `Blog & Guides${pageNum > 1 ? ` (Page ${pageNum})` : ''} — Verify TempMail`;

  const pageDesc = isArticle
    ? stripExcerpt(articlePost, 160)
    : 'Privacy guides, disposable email tutorials, OTP verification tips, and inbox security articles on Verify TempMail.';

  const ogType = isArticle ? 'article' : 'website';
  const ogImage = isArticle
    ? resolveAbsoluteUrl(origin, articlePost.coverImage)
    : resolveAbsoluteUrl(origin, summaryPosts[0]?.coverImage || '');

  const jsonLd = isArticle
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: articlePost.title,
        description: pageDesc,
        url: canonicalUrl,
        datePublished: articlePost.publishedAt || formatDate(articlePost),
        dateModified: articlePost.updatedAt || articlePost.publishedAt || formatDate(articlePost),
        author: {
          '@type': 'Person',
          name: articlePost.author || 'Mangal',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Verify TempMail',
          url: origin,
        },
        ...(ogImage ? { image: ogImage } : {}),
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Verify TempMail Blog & Guides',
        description: pageDesc,
        url: canonicalUrl,
        publisher: {
          '@type': 'Organization',
          name: 'Verify TempMail',
          url: origin,
        },
        blogPost: summaryPosts.slice(0, BLOGS_PER_PAGE).map((p) => ({
          '@type': 'BlogPosting',
          headline: p.title,
          url: `${origin}/blog/${p.slug}`,
          datePublished: p.publishedAt || formatDate(p),
          author: {
            '@type': 'Person',
            name: p.author || 'Mangal',
          },
        })),
      };

  const initialPayload = {
    mode: isArticle ? 'article' : 'index',
    path: pathname,
    posts: summaryPosts,
    article: isArticle ? articlePost : null,
  };

  let html = String(baseHtml || '');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(pageTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(pageDesc)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(pageDesc)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:type" content="${ogType}" />`
  );

  const extraHeadTags = [
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    ogImage ? `    <meta property="og:image" content="${escapeHtml(ogImage)}" />` : '',
    `    <script type="application/ld+json">${safeJsonForScript(jsonLd)}</script>`,
    `    <script id="vtm-initial-blog-data">window.__VTM_INITIAL_BLOG__=${safeJsonForScript(
      initialPayload
    )};</script>`,
  ]
    .filter(Boolean)
    .join('\n');

  html = html.replace('</head>', `${extraHeadTags}\n  </head>`);

  const ssrRootContent = isArticle
    ? renderSsrArticleMarkup({ post: articlePost, recentPosts: summaryPosts })
    : renderSsrIndexMarkup({ posts: summaryPosts, queryText, pageNum });

  html = html.replace('<div id="root"></div>', `<div id="root">${ssrRootContent}</div>`);
  return html;
}
