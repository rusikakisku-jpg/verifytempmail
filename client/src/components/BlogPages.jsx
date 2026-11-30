import React, { useState } from 'react';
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
} from 'lucide-react';
import { handleSpaLinkClick } from './InfoPages';

export const BLOG_POSTS = [
  {
    slug: 'how-temporary-email-protects-your-privacy',
    title: 'How Temporary Email Protects Your Primary Inbox From Data Breaches & Spam',
    excerpt:
      'Every time you enter your personal email on an unfamiliar website, it risks being sold or leaked. Learn how disposable addresses isolate your real identity.',
    category: 'Privacy',
    readTime: '5 min read',
    date: 'November 24, 2026',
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
    author: 'Verify TempMail Editorial',
    takeaways: [
      'Tracking pixels are invisible 1×1 images embedded inside HTML emails that ping a remote server on open.',
      'Loading remote assets can reveal your IP address, approximate city, device OS, and exact reading time.',
      'Sanitizing incoming HTML and isolating messages inside a sandbox prevents script execution and leakage.',
    ],
    sections: [
      {
        heading: 'What Is an Email Tracking Pixel?',
        paragraphs: [
          'A tracking pixel is a tiny transparent image—usually just 1×1 pixel—hidden inside the HTML layout of a newsletter or promotional email. Each recipient is given a unique image URL containing an encoded tracking ID.',
          'The moment your email app renders that image, it connects to the sender’s analytics server. Even if you never click a single link, the sender learns when you opened the email, how many times you viewed it, and which network or device you used.',
        ],
      },
      {
        heading: 'Why Unknown HTML Emails Also Carry Browser Risks',
        paragraphs: [
          'Beyond tracking pixels, poorly filtered HTML emails can contain malicious JavaScript, hidden iframes, deceptive form elements, or clickable elements disguised with misleading styling.',
        ],
        bullets: [
          'Stripping <script>, <iframe>, <object>, and inline event handlers blocks active XSS payloads.',
          'Rendering message HTML inside an isolated sandbox frame prevents access to browser storage.',
          'Separating disposable sign-ups from your main inbox ensures marketing trackers cannot profile your real address.',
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
    author: 'Verify TempMail Editorial',
    takeaways: [
      'Verification emails often bury 4–8 digit codes inside heavy banners and legal footers.',
      'Smart pattern detection highlights OTPs and confirmation links right inside your inbox preview.',
      'One-click copying speeds up sign-ups on both desktop and mobile browsers.',
    ],
    sections: [
      {
        heading: 'Why Finding Verification Codes Takes Longer Than It Should',
        paragraphs: [
          'Many modern services send heavily styled transactional emails packed with hero graphics, social icons, and promotional links. On a mobile screen, scrolling past headers just to highlight a 6-digit number wastes time and leads to typos.',
        ],
      },
      {
        heading: 'Instant OTP Badges & Verification Links',
        paragraphs: [
          'Verify TempMail automatically scans incoming subject lines and message bodies for numeric passcodes and activation URLs. As soon as an email arrives, an interactive green Copy OTP badge appears directly in your inbox list and above the message body.',
        ],
        bullets: [
          'Detects standard 4-to-8 digit security codes and hyphenated formats like 123-456.',
          'Filters out false positives such as calendar years or invoice numbers.',
          'Surfaces primary activation links so you can verify with a single tap.',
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
    author: 'Verify TempMail Editorial',
    takeaways: [
      'Using personal or shared team inboxes for QA testing quickly creates clutter and false positives.',
      'Fresh disposable addresses ensure every registration test starts with a clean, isolated state.',
      'Inspecting raw message headers and links verifies formatting before production releases.',
    ],
    sections: [
      {
        heading: 'The Problem With Shared QA Test Inboxes',
        paragraphs: [
          'When multiple developers or testers reuse the same staging email address, verification emails overlap and trigger rate limits or "email already exists" errors. Cleaning up old accounts after every test run slows down release cycles.',
        ],
      },
      {
        heading: 'Isolated Mailboxes for Every Test Run',
        paragraphs: [
          'Generating a fresh temporary address for each test session guarantees clean delivery, isolated OTP codes, and fast verification—without leaving stale test accounts tied to anyone’s real inbox.',
        ],
        tip: 'Download the .eml source of test emails whenever you need to inspect SPF/DKIM headers or raw MIME formatting.',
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
    author: 'Verify TempMail Editorial',
    takeaways: [
      'Disposable email is instant, anonymous, and expires automatically with zero forwarding clutter.',
      'Forwarding aliases are best when you need ongoing replies or long-term account access.',
      'Using both strategically gives you full control over what enters your real inbox.',
    ],
    sections: [
      {
        heading: 'When Disposable Email Is the Right Choice',
        paragraphs: [
          'If you only need to unlock a single PDF download, connect to public Wi-Fi, preview a free trial, or test a service once, creating a forwarding alias is unnecessary overhead. A disposable inbox gives you an address instantly and never forwards future spam back to your real mailbox.',
        ],
      },
      {
        heading: 'When You Need a Permanent Address or Alias',
        paragraphs: [
          'For accounts you intend to maintain—such as online banking, tax portals, work tools, or paid subscriptions—always use a permanent email address or a dedicated long-term alias you control.',
        ],
      },
    ],
  },
];

export function getBlogPost(slug) {
  return BLOG_POSTS.find((p) => p.slug === slug) || null;
}

export function BlogIndexPage({ onNavigate }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Privacy', 'Security', 'Guides'];

  const filtered =
    activeCategory === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.category === activeCategory);

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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

        <div className="max-w-2xl mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Verify TempMail Blog</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Email Privacy & Online Safety Guides
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Practical guides on protecting your real inbox from spam, avoiding tracking pixels, and verifying accounts safely.
          </p>
        </div>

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
  const [copiedLink, setCopiedLink] = useState(false);
  const post = getBlogPost(slug);

  if (!post) {
    return <BlogIndexPage onNavigate={onNavigate} />;
  }

  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  const handleShareCopy = () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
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

        {/* Full Editorial Article */}
        <article className="rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft overflow-hidden">
          {/* Article Header */}
          <header className="px-6 sm:px-10 py-8 sm:py-10 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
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
            <p className="mt-4 text-sm sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              {post.excerpt}
            </p>

            <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <User className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white leading-none">{post.author}</p>
                <p className="text-[11px] text-slate-400 mt-1">Privacy & Security Research</p>
              </div>
            </div>
          </header>

          {/* Article Body */}
          <div className="px-6 sm:px-10 py-8 space-y-8 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {/* Key Takeaways Box */}
            {post.takeaways?.length > 0 && (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3">
                  Key Takeaways
                </p>
                <ul className="space-y-2.5 text-xs sm:text-sm">
                  {post.takeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Structured Sections */}
            {post.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3.5">
                <h2 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {sec.heading}
                </h2>
                {sec.paragraphs?.map((para, idx) => (
                  <p key={idx}>{para}</p>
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

        {/* Related Articles */}
        <div className="mt-10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
            Continue Reading
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
      </div>
    </section>
  );
}
