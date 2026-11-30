import React, { useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  Zap,
  QrCode,
  Layers,
  Code2,
  ChevronDown,
  Lock,
  CheckCircle2,
  ArrowRight,
  Globe,
  Calendar,
} from 'lucide-react';
import { handleSpaLinkClick } from './InfoPages';
import { BLOG_POSTS } from './BlogPages';

const FEATURES = [
  {
    icon: KeyRound,
    title: 'Instant OTP Auto-Detection',
    desc: 'Automatically extracts 4–8 digit verification codes and confirmation links into a 1-click copy banner.',
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    icon: ShieldCheck,
    title: 'XSS-Safe & Tracker Shield',
    desc: 'Every HTML message is scrubbed and rendered inside an isolated sandbox frame with external pixel blocking.',
    color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  },
  {
    icon: Zap,
    title: 'Global Edge & Multi-MX',
    desc: 'Redundant custom & cloud MX pools ensure verification emails arrive in seconds with zero downtime.',
    color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
  },
  {
    icon: Layers,
    title: 'Multi-Inbox Vault',
    desc: 'Switch seamlessly between up to 10 active disposable addresses saved locally in your browser.',
    color: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20',
  },
  {
    icon: QrCode,
    title: 'QR Mobile Handoff',
    desc: 'Scan the generated SVG QR code with your phone camera to transfer your temporary address instantly.',
    color: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20',
  },
  {
    icon: Code2,
    title: 'Developer JSON API',
    desc: 'Built-in REST endpoints for Playwright, Cypress, and CI signup verification automation.',
    color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  },
];

const FAQS = [
  {
    q: 'Are emails received on Verify TempMail real?',
    a: 'Yes. Verify TempMail uses live disposable MX infrastructure so real websites, SaaS trials, and OTP verification systems deliver messages directly to your inbox.',
  },
  {
    q: 'How does OTP auto-extraction work?',
    a: 'Every incoming message subject and body is scanned for verification codes and confirmation URLs, surfacing a 1-click Copy OTP button in both the inbox list and reader.',
  },
  {
    q: 'Is it safe to open unknown HTML emails?',
    a: 'Yes. All HTML is sanitized on both server and client, rendered in a strict iframe sandbox, and remote images are blocked by default to prevent tracking.',
  },
  {
    q: 'Can I choose my own custom username or domain?',
    a: 'Yes. Click "Custom Alias & Domain" above the inbox to pick your own handle and select any available domain.',
  },
  {
    q: 'Should I use a disposable address for banking or recovery?',
    a: 'No. Temporary addresses expire automatically and are meant strictly for privacy, software testing, and non-sensitive sign-ups.',
  },
];

export function LandingContent({ onNavigate }) {
  const [openFaq, setOpenFaq] = useState(0);
  const latestPosts = BLOG_POSTS.slice(0, 3);

  return (
    <>
      {/* Enterprise Trust Strip */}
      <section className="py-5 border-y border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { label: 'Zero Registration', icon: CheckCircle2 },
            { label: '1-Click OTP Detection', icon: KeyRound },
            { label: 'Sandboxed HTML Security', icon: Lock },
            { label: 'Receive-Only Privacy', icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                <Icon className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section id="features" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Platform Capabilities
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Engineered for privacy, speed, and verification
              </h2>
            </div>
            <a
              href="/security"
              onClick={(e) => handleSpaLinkClick(e, '/security', onNavigate)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline self-start md:self-auto"
            >
              Read our Security Architecture
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-indigo-500/40 transition-all shadow-sm hover:shadow-md"
                >
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${f.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 bg-slate-100/70 dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              How Verify TempMail works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Copy Your Address',
                desc: 'Use the instant address provisioned at the top or customize your own handle and domain.',
              },
              {
                step: '02',
                title: 'Verify Anywhere',
                desc: 'Enter the address into websites, free trials, downloads, or QA test flows.',
              },
              {
                step: '03',
                title: 'Copy OTP & Burn',
                desc: 'Grab your auto-extracted verification code in 1 click, then burn the inbox anytime.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm"
              >
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-indigo-600 text-white">
                  STEP {s.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Blog Articles Preview */}
      <section className="py-16 sm:py-20 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Resources & Blog
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Latest privacy & security guides
              </h2>
            </div>
            <a
              href="/blog"
              onClick={(e) => handleSpaLinkClick(e, '/blog', onNavigate)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline self-start sm:self-auto"
            >
              View all articles
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestPosts.map((post) => (
              <article
                key={post.slug}
                className="group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:border-indigo-500/40 transition-all shadow-sm hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold">
                      {post.category}
                    </span>
                    <span className="text-slate-400">{post.readTime}</span>
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                    >
                      {post.title}
                    </a>
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400 inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {post.date}
                  </span>
                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => handleSpaLinkClick(e, `/blog/${post.slug}`, onNavigate)}
                    className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                  >
                    Read
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-slate-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-indigo-500' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/70 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

export function SiteFooter({ onNavigate }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Summary */}
          <div className="lg:col-span-5 space-y-4">
            <a
              href="/"
              onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
              className="inline-flex items-center gap-2.5 text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-emerald-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-lg text-slate-900 dark:text-white block leading-none">
                  Verify <span className="text-indigo-600 dark:text-indigo-400">TempMail</span>
                </span>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Instant OTP & Disposable Inbox
                </span>
              </div>
            </a>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              Privacy-first disposable email service with automatic OTP extraction, sandboxed email rendering, and zero user registration.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Globe className="w-3.5 h-3.5" />
              <span>All MX & Edge Systems Operational</span>
            </div>
          </div>

          {/* Platform */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Platform
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/" onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Live Temp Inbox
                </a>
              </li>
              <li>
                <a href="/blog" onClick={(e) => handleSpaLinkClick(e, '/blog', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Blog & Guides
                </a>
              </li>
              <li>
                <a href="/security" onClick={(e) => handleSpaLinkClick(e, '/security', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Security
                </a>
              </li>
              <li>
                <a href="/api-docs" onClick={(e) => handleSpaLinkClick(e, '/api-docs', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Developer API
                </a>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Company
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/about" onClick={(e) => handleSpaLinkClick(e, '/about', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  About Us
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => handleSpaLinkClick(e, '/contact', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Contact & Support
                </a>
              </li>
              <li>
                <a href="/abuse" onClick={(e) => handleSpaLinkClick(e, '/abuse', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Report Abuse / DMCA
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Legal
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/privacy" onClick={(e) => handleSpaLinkClick(e, '/privacy', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" onClick={(e) => handleSpaLinkClick(e, '/terms', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="/cookies" onClick={(e) => handleSpaLinkClick(e, '/cookies', onNavigate)} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {year} Verify TempMail. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>Receive-only disposable architecture • Zero tracking cookies</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
