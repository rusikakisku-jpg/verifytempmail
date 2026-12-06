// SEO server-side rendering for the non-blog public pages.
// Additive module: produces crawlable HTML (unique title, description,
// canonical, structured data and real text content) for routes that the
// React SPA renders client-side, plus a proper 404 page for unknown URLs.

export const SITE_NAME = 'Verify TempMail';

// Last real content change of the static pages (used by sitemap.xml).
// Update this date whenever the text of a static page changes.
export const STATIC_PAGES_LASTMOD = '2026-12-06';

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

const FEATURES = [
  {
    title: 'Keep Your Real Inbox Clean',
    desc: 'Use a separate disposable address for newsletters, free trials, and one-time registrations so spam never reaches your personal account.',
  },
  {
    title: 'Instant OTP Highlighting',
    desc: 'Verification codes and activation links are detected automatically inside incoming messages so you can copy them in one click.',
  },
  {
    title: 'Safe HTML Preview',
    desc: 'Unsafe scripts and hidden tracking elements are stripped before messages are displayed, keeping your browser protected.',
  },
  {
    title: 'Ready Without Sign-Up',
    desc: 'No account creation, passwords, or phone verification required. Open the page and your temporary inbox is ready immediately.',
  },
  {
    title: 'Recent Address Vault',
    desc: 'Switch back to any of your recent temporary addresses stored locally in your browser whenever you need to re-check a confirmation.',
  },
  {
    title: 'Easy Mobile QR Access',
    desc: 'Scan the QR code with your smartphone camera to copy your temporary email address directly when signing up on mobile apps.',
  },
];

const STEPS = [
  {
    title: 'Copy Your Email Address',
    desc: 'Click Copy next to the temporary email address displayed at the top of the page.',
  },
  {
    title: 'Use It for Sign-Ups',
    desc: 'Paste the address into any registration form, trial signup, or download page.',
  },
  {
    title: 'Read & Verify Instantly',
    desc: 'Wait a few seconds for incoming messages and OTP codes to appear automatically in your inbox.',
  },
];

const FAQS = [
  {
    q: 'What is a temporary email address?',
    a: 'A temporary email address (also called disposable email) is a short-lived inbox you can use to receive verification messages and OTPs without sharing your real personal email.',
  },
  {
    q: 'Are emails received on Verify TempMail real?',
    a: 'Yes. Verify TempMail uses active mail servers to receive real confirmation links, sign-up notifications, and verification codes from websites.',
  },
  {
    q: 'How long do temporary emails remain available?',
    a: 'Messages are stored temporarily for verification and automatically expire after their retention period. You can also delete messages or generate a new address at any time.',
  },
  {
    q: 'Do I need to create an account to use Verify TempMail?',
    a: 'No. Your disposable email address is generated automatically as soon as you visit the site—no registration or personal details are needed.',
  },
  {
    q: 'Should I use a disposable email for banking or permanent accounts?',
    a: 'No. Because temporary addresses expire automatically, always use your personal permanent email for banking, government services, or accounts you want to keep long-term.',
  },
];

function cardList(items, tag = 'h2') {
  return items
    .map((i) => `<section><${tag}>${escapeHtml(i.title)}</${tag}><p>${escapeHtml(i.desc)}</p></section>`)
    .join('\n');
}

function policyList(items) {
  return items
    .map(
      (i, idx) =>
        `<section><h2>${String(idx + 1).padStart(2, '0')}. ${escapeHtml(i.title)}</h2><p>${escapeHtml(i.desc)}</p></section>`
    )
    .join('\n');
}

// Static public pages. Titles mirror PAGE_META in client/src/components/InfoPages.jsx
// so the server HTML and the client-rendered page stay consistent.
export const STATIC_SEO_PAGES = {
  '/': {
    title: 'Verify TempMail — Instant Disposable Email & OTP Verification Inbox',
    fullTitle: true,
    description:
      'Free temp mail: get an instant disposable email address with no sign-up. Receive OTP codes and verification links in seconds and keep your real inbox free from spam.',
    changefreq: 'daily',
    priority: '1.0',
  },
  '/about': {
    title: 'About Verify TempMail',
    description:
      'Verify TempMail is a privacy-focused disposable email platform that keeps your personal inbox safe from spam, newsletters, data breaches, and tracking pixels.',
    h1: 'About Verify TempMail',
    subtitle: 'Privacy-first disposable email engineered for speed, security, and instant OTP verification.',
    body: (host) => `
<p><strong>Verify TempMail</strong> (${escapeHtml(host)}) is a privacy-focused disposable email platform designed to keep your personal inbox safe from spam, promotional newsletters, data breaches, and hidden email tracking pixels.</p>
<p>Whether you are testing software registration flows, downloading whitepapers, or signing up for online services without exposing your real identity, Verify TempMail provisions a ready-to-use inbox immediately with zero registration.</p>
${cardList([
  {
    title: 'Automatic OTP Extraction',
    desc: 'Scans incoming verification messages for 4–8 digit passcodes and confirmation links so you can copy them in one click.',
  },
  {
    title: 'Multi-Domain Infrastructure',
    desc: 'Routes mail through active custom and cloud MX pools for fast, reliable delivery across global services.',
  },
  {
    title: 'Zero Registration Needed',
    desc: 'No personal email, password, or phone verification required. Open the site and your temporary inbox is immediately active.',
  },
  {
    title: 'Strict UI Domain Isolation',
    desc: `The primary interface domain (${host}) serves only the web application and never sends or receives disposable email.`,
  },
])}`,
    changefreq: 'monthly',
    priority: '0.6',
  },
  '/security': {
    title: 'Security & Zero-Logs',
    description:
      'How Verify TempMail sanitizes untrusted email HTML, renders messages in a sandbox, blocks tracking pixels by default, and expires temporary inboxes automatically.',
    h1: 'Security & Zero-Logs',
    subtitle: 'How we isolate untrusted HTML, block tracking pixels, and protect your identity.',
    body: () => `
<p>Receiving email from untrusted senders carries privacy and browser security risks. Verify TempMail applies multiple isolation controls before displaying any message:</p>
${cardList([
  {
    title: 'Dual-Layer HTML Sanitization',
    desc: 'Incoming HTML is stripped of <script>, <iframe>, <object>, <embed>, <form>, javascript: links, and inline event handlers on both the backend and client.',
  },
  {
    title: 'Sandboxed Message Rendering',
    desc: 'Email bodies render inside an isolated iframe sandbox so untrusted markup cannot read browser storage or interact with the main application.',
  },
  {
    title: 'Default Tracker Pixel Blocking',
    desc: 'External images are blocked by default ("Trackers Blocked" mode) so senders cannot harvest your IP address or open timestamp.',
  },
  {
    title: 'Receive-Only Architecture',
    desc: 'Temporary addresses cannot transmit outbound mail, eliminating spam relay or spoofing risks.',
  },
  {
    title: 'Automatic Ephemeral Expiry',
    desc: 'Temporary mailboxes and messages expire automatically based on the configured retention TTL.',
  },
])}`,
    changefreq: 'monthly',
    priority: '0.7',
  },
  '/api-docs': {
    title: 'Developer REST API',
    description:
      'Use the Verify TempMail REST API to automate QA sign-ups and OTP extraction in Playwright, Cypress, or Selenium tests with simple JSON endpoints.',
    h1: 'Developer REST API',
    subtitle: 'Automate QA sign-ups, OTP extraction, and integration testing with clean JSON endpoints.',
    body: (host, origin) => `
<p>Integrate Verify TempMail into Playwright, Cypress, Selenium, or automated QA workflows. Base URL: <code>${escapeHtml(origin)}</code></p>
<section><h2>1. List Available Domains</h2><pre><code>GET ${escapeHtml(origin)}/api/domains</code></pre></section>
<section><h2>2. Create a Disposable Mailbox</h2><pre><code>POST ${escapeHtml(origin)}/api/mailbox/create</code></pre></section>
<section><h2>3. Fetch Messages &amp; Extracted OTPs</h2><pre><code>POST ${escapeHtml(origin)}/api/mailbox/messages</code></pre></section>
<section><h2>4. Read Full Sanitized Message</h2><pre><code>POST ${escapeHtml(origin)}/api/mailbox/message</code></pre></section>`,
    changefreq: 'monthly',
    priority: '0.5',
  },
  '/privacy': {
    title: 'Privacy Policy',
    description:
      'Read the Verify TempMail privacy policy: no account required, temporary message storage with automatic expiry, and how browser storage is used.',
    h1: 'Privacy Policy',
    subtitle: 'Effective Date: November 2026 — Clear, transparent data minimization.',
    body: (host) =>
      policyList([
        {
          title: 'Overview',
          desc: `Verify TempMail (“we”, “our”, or “the Service”) respects your privacy. This Privacy Policy explains what limited technical data is processed when you visit ${host} and how temporary email data is handled.`,
        },
        {
          title: 'No Account or Personal Identifiers',
          desc: 'We do not require account registration and never ask for your name, personal email address, phone number, or billing details.',
        },
        {
          title: 'Ephemeral Message Storage',
          desc: 'Emails delivered to temporary addresses are stored strictly for the duration needed to display them in your inbox and are automatically purged after their expiration window (default 60 minutes for managed domains). You may also delete individual messages or burn your inbox at any time.',
        },
        {
          title: 'Local Browser Storage',
          desc: 'Your active disposable mailbox session and session history (up to 10 recent addresses) are stored in your tab via sessionStorage and automatically clear when you close the browser tab. Theme and notification sound preferences are stored locally via localStorage.',
        },
        {
          title: 'Your Privacy Rights (GDPR / CCPA)',
          desc: 'Because we do not maintain user accounts or permanent personal profiles, you have direct control over your data by deleting messages in-app, burning your temporary inbox, or closing your browser tab. For any privacy inquiries, reach us via the Contact & Support page.',
        },
      ]),
    changefreq: 'monthly',
    priority: '0.6',
  },
  '/terms': {
    title: 'Terms of Service',
    description:
      'Terms of Service for Verify TempMail: permitted use, prohibited activities, and why disposable addresses should not be used for permanent accounts.',
    h1: 'Terms of Service',
    subtitle: 'Effective Date: November 2026 — Usage guidelines for Verify TempMail.',
    body: (host) =>
      policyList([
        {
          title: 'Acceptance of Terms',
          desc: `By accessing or using Verify TempMail (${host}), you agree to comply with these Terms of Service and all applicable laws.`,
        },
        {
          title: 'Permitted Use',
          desc: 'Verify TempMail is intended for protecting personal privacy during online registrations, evaluating trials, and conducting legitimate software QA testing.',
        },
        {
          title: 'No Permanent Recovery Guarantee',
          desc: 'Temporary email addresses are short-lived and may expire or become inaccessible at any time. Do not use disposable addresses for banking, financial services, healthcare portals, government records, or permanent account recovery.',
        },
        {
          title: 'Prohibited Activities',
          desc: 'You must not use the Service for fraud, phishing, harassment, malware distribution, or high-volume automated abuse. Access may be restricted without notice if abusive behavior is detected.',
        },
        {
          title: 'Limitation of Liability',
          desc: 'The Service is provided on an “as is” and “as available” basis without warranties of continuous uptime or permanent message retention.',
        },
      ]),
    changefreq: 'monthly',
    priority: '0.6',
  },
  '/cookies': {
    title: 'Cookie & Storage Policy',
    description:
      'Which browser storage Verify TempMail uses for your inbox session, theme, and sound preferences, and how long each item is kept.',
    h1: 'Cookie & Storage Policy',
    subtitle: 'Zero advertising cookies. Only essential browser storage needed for your inbox session.',
    body: () => `
<p>Verify TempMail uses only essential browser storage required for core inbox functionality:</p>
<table>
<thead><tr><th>Key / Storage</th><th>Type</th><th>Purpose</th></tr></thead>
<tbody>
<tr><td>vtm_theme</td><td>localStorage</td><td>Saves your Light or Dark theme selection.</td></tr>
<tr><td>vtm_sound</td><td>localStorage</td><td>Saves your new-email sound alert toggle.</td></tr>
<tr><td>vtm_active_mailbox_v1</td><td>sessionStorage</td><td>Keeps your current disposable inbox active during the open tab session and clears on tab close.</td></tr>
<tr><td>vtm_mailbox_vault_v1</td><td>sessionStorage</td><td>Temporarily keeps up to 10 recent addresses in the current tab session and clears on tab close.</td></tr>
<tr><td>vtm_admin</td><td>HttpOnly Cookie</td><td>Used strictly on administrator routes for authenticated sessions.</td></tr>
</tbody>
</table>`,
    changefreq: 'monthly',
    priority: '0.5',
  },
  '/abuse': {
    title: 'Anti-Abuse & DMCA Policy',
    description:
      'Verify TempMail anti-abuse and DMCA policy: receive-only addresses, automatic purge, and how to report misuse of a disposable address.',
    h1: 'Anti-Abuse & DMCA Policy',
    subtitle: 'Receive-only disposable infrastructure built strictly against spam and misuse.',
    body: () => `
<p>Verify TempMail operates a strict anti-abuse and DMCA compliance policy:</p>
${cardList([
  {
    title: 'Receive-Only Architecture',
    desc: 'Users cannot send emails from any disposable address on Verify TempMail, preventing outbound spam or phishing campaigns.',
  },
  {
    title: 'Primary Domain Isolation',
    desc: 'The main website domain does not accept inbound or outbound temporary email traffic.',
  },
  {
    title: 'Automatic Purge',
    desc: 'All disposable mailboxes and incoming messages expire automatically after their retention window.',
  },
  {
    title: 'Reporting Abuse or DMCA Notices',
    desc: 'Send the affected disposable address, timestamp, and relevant details via our Contact page so administrators can inspect and purge violating records immediately.',
  },
])}`,
    changefreq: 'monthly',
    priority: '0.5',
  },
  '/contact': {
    title: 'Contact & Support',
    description:
      'Contact Verify TempMail support for help with temporary inboxes, privacy questions, API usage, or to report abuse.',
    h1: 'Contact & Support',
    subtitle: 'Reach out for custom domain support, API questions, or abuse reporting.',
    body: (host) => `
<p>Need help with Verify TempMail, have a privacy question, or want to report abuse? Send us a message or reach out directly below.</p>
<section><h2>General Support</h2><p><a href="mailto:support@${escapeHtml(host)}">support@${escapeHtml(host)}</a></p></section>
<section><h2>Abuse &amp; DMCA</h2><p><a href="mailto:abuse@${escapeHtml(host)}">abuse@${escapeHtml(host)}</a></p>
<p>For abuse reports, please include the temporary recipient address and approximate date/time.</p></section>`,
    changefreq: 'monthly',
    priority: '0.6',
  },
};

export function isStaticSeoPath(pathname) {
  return Object.prototype.hasOwnProperty.call(STATIC_SEO_PAGES, pathname);
}

// Hosts that must never get SEO rewrites (admin subdomain, local dev, raw IPs).
export function isSeoExemptHost(host = '') {
  const h = String(host || '').toLowerCase();
  return (
    !h ||
    h.startsWith('setup.') ||
    h === 'localhost' ||
    h === '127.0.0.1' ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(h)
  );
}

const NAV_LINKS = [
  ['/', 'Temp Mail'],
  ['/blog', 'Blog'],
  ['/about', 'About'],
  ['/security', 'Security'],
  ['/api-docs', 'API'],
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms of Service'],
  ['/cookies', 'Cookie Policy'],
  ['/abuse', 'Anti-Abuse'],
  ['/contact', 'Contact'],
];

function renderNav() {
  return `<nav aria-label="Site">${NAV_LINKS.map(
    ([href, label]) => `<a href="${href}">${escapeHtml(label)}</a>`
  ).join(' · ')}</nav>`;
}

function renderLatestPosts(posts = []) {
  if (!posts.length) return '';
  return `<section><h2>Latest Guides from the Blog</h2><ul>${posts
    .slice(0, 6)
    .map(
      (p) =>
        `<li><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a>${
          p.excerpt ? ` — ${escapeHtml(String(p.excerpt).slice(0, 160))}` : ''
        }</li>`
    )
    .join('')}</ul><p><a href="/blog">View all articles</a></p></section>`;
}

function renderHomeMarkup(posts) {
  return `<main>
  <header>
    <h1>Free Temp Mail — Instant Disposable Email Address</h1>
    <p>Get a free temporary email address instantly. Receive OTP codes and verification links in seconds, with no registration, and keep spam away from your real inbox.</p>
  </header>
  <section><h2>A simple, reliable way to protect your inbox</h2>
  ${cardList(FEATURES, 'h3')}
  </section>
  <section><h2>How it works</h2>
  <p>Receive verification emails in three quick steps without exposing your personal address.</p>
  <ol>${STEPS.map((s) => `<li><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.desc)}</p></li>`).join('')}</ol>
  </section>
  <section><h2>Frequently Asked Questions</h2>
  ${FAQS.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('\n')}
  </section>
  ${renderLatestPosts(posts)}
  ${renderNav()}
</main>`;
}

function renderInfoMarkup(page, host, origin) {
  return `<main>
  <nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>${escapeHtml(page.h1)}</span></nav>
  <article>
    <header><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.subtitle || '')}</p></header>
    ${page.body ? page.body(host, origin) : ''}
  </article>
  ${renderNav()}
</main>`;
}

function render404Markup(posts) {
  return `<main>
  <h1>Page Not Found</h1>
  <p>The page you are looking for does not exist or has been moved. Create a free temporary email on the <a href="/">home page</a> or browse our guides below.</p>
  ${renderLatestPosts(posts)}
  ${renderNav()}
</main>`;
}

function applyHead(baseHtml, { title, description, canonicalUrl, ogType = 'website', robots, jsonLd = [] }) {
  let html = String(baseHtml || '');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:type" content="${ogType}" />`
  );
  const tags = [
    robots ? `    <meta name="robots" content="${escapeHtml(robots)}" />` : '',
    canonicalUrl ? `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />` : '',
    canonicalUrl ? `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />` : '',
    `    <meta property="og:site_name" content="${SITE_NAME}" />`,
    `    <meta name="twitter:card" content="summary" />`,
    `    <meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(description)}" />`,
    ...jsonLd.map((d) => `    <script type="application/ld+json">${safeJsonForScript(d)}</script>`),
  ]
    .filter(Boolean)
    .join('\n');
  return html.replace('</head>', `${tags}\n  </head>`);
}

export function buildStaticPageHtml({ baseHtml, origin, host, pathname, posts = [] }) {
  const page = STATIC_SEO_PAGES[pathname];
  if (!page) return null;
  const canonicalUrl = pathname === '/' ? `${origin}/` : `${origin}${pathname}`;
  const title = page.fullTitle ? page.title : `${page.title} — ${SITE_NAME}`;

  const jsonLd = [];
  if (pathname === '/') {
    jsonLd.push(
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: `${origin}/`,
        description: page.description,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${origin}/`,
        logo: `${origin}/favicon.svg`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: `${SITE_NAME} — Temporary Email`,
        url: `${origin}/`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: page.description,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }
    );
  } else {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: page.h1, item: canonicalUrl },
      ],
    });
  }

  let html = applyHead(baseHtml, {
    title,
    description: page.description,
    canonicalUrl,
    robots: 'index, follow, max-image-preview:large',
    jsonLd,
  });
  const markup = pathname === '/' ? renderHomeMarkup(posts) : renderInfoMarkup(page, host, origin);
  html = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
  return html;
}

export function buildNotFoundHtml({ baseHtml, posts = [] }) {
  let html = applyHead(baseHtml, {
    title: `Page Not Found — ${SITE_NAME}`,
    description: 'The requested page could not be found on Verify TempMail.',
    robots: 'noindex, follow',
  });
  html = html.replace('<div id="root"></div>', `<div id="root">${render404Markup(posts)}</div>`);
  return html;
}

export function addNoindexToHtml(html) {
  return String(html || '').replace(
    '</head>',
    `    <meta name="robots" content="noindex, follow" />\n  </head>`
  );
}
