import React, { useState } from 'react';
import { ArrowLeft, Calendar, Clock, ArrowRight, BookOpen, Tag } from 'lucide-react';
import { handleSpaLinkClick } from './InfoPages';

export const BLOG_POSTS = [
  {
    slug: 'how-temporary-email-protects-your-privacy',
    title: 'How Temporary Email Protects Your Primary Inbox From Data Breaches & Spam',
    excerpt:
      'Every time you enter your personal email on an unfamiliar website, it risks being sold or leaked. Learn how disposable addresses isolate your real identity.',
    category: 'Privacy',
    readTime: '4 min read',
    date: 'November 24, 2026',
    sections: [
      {
        heading: 'Why Your Primary Email Address Is a Single Point of Failure',
        body: 'Your primary email address acts as the master key to your banking, cloud storage, social accounts, and password resets. Once that address appears in a third-party marketing list or database breach, spam and targeted phishing attacks follow for years.',
      },
      {
        heading: 'Isolating Untrusted Sign-Ups',
        body: 'Using a disposable address from Verify TempMail creates a clean firewall between one-time registrations and your personal inbox. You still receive confirmation links and verification codes in seconds, while keeping your real address completely private.',
      },
      {
        heading: 'When to Burn Your Disposable Address',
        body: 'After downloading a resource, testing a free trial, or completing a one-off sign-up, clicking Burn & Rotate immediately retires the session so follow-up marketing drips never reach you.',
      },
    ],
  },
  {
    slug: 'email-tracking-pixels-explained',
    title: 'Email Tracking Pixels Explained: How Marketers Track Opens & How We Block Them',
    excerpt:
      'Hidden 1x1 remote images reveal your IP address, device type, and exact open time. Discover how Verify TempMail blocks trackers by default.',
    category: 'Security',
    readTime: '5 min read',
    date: 'November 18, 2026',
    sections: [
      {
        heading: 'What Is a Tracking Pixel?',
        body: 'Many promotional and transactional emails embed an invisible 1×1 pixel image hosted on an external analytics server. The moment your email client loads remote images, your browser sends a request containing your IP address, user-agent, and timestamp.',
      },
      {
        heading: 'How Verify TempMail Neutralizes Trackers',
        body: 'Every email opened in Verify TempMail defaults to Trackers Blocked mode, stripping external image URLs until you explicitly choose to load them. All scripts, iframes, and event handlers are also removed before rendering inside a strict sandbox.',
      },
    ],
  },
  {
    slug: 'instant-otp-verification-without-personal-email',
    title: 'How Automatic OTP Extraction Speeds Up Verification Safely',
    excerpt:
      'Stop digging through long HTML marketing templates to find a 6-digit code. See how instant OTP parsing surfaces codes in one click.',
    category: 'Guides',
    readTime: '3 min read',
    date: 'November 12, 2026',
    sections: [
      {
        heading: 'The Problem With Cluttered Verification Emails',
        body: 'Modern sign-up emails are often packed with banners, footers, and heavy styling that make locating a 6-digit code annoying—especially on mobile screens.',
      },
      {
        heading: '1-Click OTP & Verification Link Detection',
        body: 'Verify TempMail automatically scans incoming subject lines and message bodies for verification codes and confirmation URLs, pinning a green Copy OTP badge directly onto the inbox row and message header.',
      },
    ],
  },
  {
    slug: 'automating-qa-signup-tests-with-temp-mail-api',
    title: 'Automating End-to-End Signup & OTP Tests Using the Verify TempMail API',
    excerpt:
      'A practical guide for QA engineers and developers to provision disposable mailboxes and assert OTP delivery in CI pipelines.',
    category: 'Developers',
    readTime: '6 min read',
    date: 'November 5, 2026',
    sections: [
      {
        heading: 'Why Mocked Email Tests Miss Real Bugs',
        body: 'Stubbing your mailer in unit tests leaves SMTP headers, HTML formatting, and verification link routing untested. Real disposable mailboxes let Playwright or Cypress verify the entire registration flow end-to-end.',
      },
      {
        heading: 'Three-Step Automation Flow',
        body: 'Call POST /api/mailbox/create before your test runs, submit the generated address in your signup form, and poll POST /api/mailbox/messages until the otps array contains your fresh verification code.',
      },
    ],
  },
  {
    slug: 'disposable-email-vs-email-aliases',
    title: 'Disposable Email vs. Email Aliases: Which One Should You Use?',
    excerpt:
      'Not sure whether you need a throwaway inbox or a forwarding alias? Compare both approaches for everyday privacy.',
    category: 'Privacy',
    readTime: '4 min read',
    date: 'October 29, 2026',
    sections: [
      {
        heading: 'When Disposable Email Wins',
        body: 'Disposable addresses require zero setup, never forward spam to your real inbox, and are ideal for one-time downloads, Wi-Fi portals, trials, and quick verifications.',
      },
      {
        heading: 'When Long-Term Aliases Make Sense',
        body: 'For accounts you plan to keep for years—such as banking, cloud hosting, or billing—use a permanent email or long-term alias instead of an ephemeral disposable inbox.',
      },
    ],
  },
];

export function getBlogPost(slug) {
  return BLOG_POSTS.find((p) => p.slug === slug) || null;
}

export function BlogIndexPage({ onNavigate }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Privacy', 'Security', 'Guides', 'Developers'];

  const filtered =
    activeCategory === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.category === activeCategory);

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-500" />
            <span>Back to Live Inbox</span>
          </a>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Verify TempMail / <strong className="text-slate-900 dark:text-white">Blog</strong>
          </span>
        </div>

        {/* Blog Header */}
        <div className="max-w-2xl mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Verify TempMail Blog</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Privacy, Email Security & QA Guides
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Practical articles on stopping inbox spam, blocking email trackers, and automating OTP verification.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Blog Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:border-indigo-500/40 transition-all shadow-sm hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold">
                    <Tag className="w-3 h-3" />
                    {post.category}
                  </span>
                  <span className="text-slate-400 font-medium">{post.readTime}</span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                  >
                    {post.title}
                  </a>
                </h2>

                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {post.date}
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
          ))}
        </div>
      </div>
    </section>
  );
}

export function BlogArticlePage({ slug, onNavigate }) {
  const post = getBlogPost(slug);

  if (!post) {
    return <BlogIndexPage onNavigate={onNavigate} />;
  }

  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/blog"
            onClick={(e) => handleSpaLinkClick(e, '/blog', onNavigate)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-500" />
            <span>All Blog Articles</span>
          </a>

          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            <a href="/" onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)} className="hover:text-indigo-500">
              Home
            </a>{' '}
            /{' '}
            <a href="/blog" onClick={(e) => handleSpaLinkClick(e, '/blog', onNavigate)} className="hover:text-indigo-500">
              Blog
            </a>
          </div>
        </div>

        {/* Main Article Card */}
        <article className="rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft overflow-hidden">
          <div className="px-6 sm:px-8 py-8 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
            <div className="flex flex-wrap items-center gap-3 text-xs mb-4">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                {post.date}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {post.title}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {post.excerpt}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {post.sections.map((sec) => (
              <div key={sec.heading} className="space-y-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {sec.heading}
                </h2>
                <p>{sec.body}</p>
              </div>
            ))}

            <div className="mt-8 p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                  Need a disposable email right now?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Generate an encrypted inbox in one click with automatic OTP detection.
                </p>
              </div>
              <a
                href="/"
                onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shrink-0"
              >
                Open Temp Inbox
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </article>

        {/* Related Articles */}
        <div className="mt-10">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
            More From Verify TempMail Blog
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((r) => (
              <a
                key={r.slug}
                href={`/blog/${r.slug}`}
                onClick={(e) => handleSpaLinkClick(e, `/blog/${r.slug}`, onNavigate)}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/40 transition-colors"
              >
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">
                  {r.category} • {r.readTime}
                </span>
                <p className="mt-1 font-bold text-sm text-slate-900 dark:text-white leading-snug">
                  {r.title}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
