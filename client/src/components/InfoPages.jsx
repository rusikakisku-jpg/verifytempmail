import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  FileText,
  Scale,
  Cookie,
  AlertTriangle,
  Code2,
  Mail,
  Info,
  CheckCircle2,
  Copy,
  Check,
  Send,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export const PAGE_META = {
  '/about': {
    id: 'about',
    category: 'Platform',
    title: 'About Verify TempMail',
    subtitle: 'Privacy-first disposable email engineered for speed, security, and instant OTP verification.',
    icon: Info,
  },
  '/security': {
    id: 'security',
    category: 'Security',
    title: 'Security & Zero-Logs',
    subtitle: 'How we isolate untrusted HTML, block tracking pixels, and protect your identity.',
    icon: Lock,
  },
  '/api-docs': {
    id: 'api-docs',
    category: 'Developers',
    title: 'Developer REST API',
    subtitle: 'Automate QA sign-ups, OTP extraction, and integration testing with clean JSON endpoints.',
    icon: Code2,
  },
  '/privacy': {
    id: 'privacy',
    category: 'Legal',
    title: 'Privacy Policy',
    subtitle: 'Effective Date: November 2026 — Clear, transparent data minimization.',
    icon: ShieldCheck,
  },
  '/terms': {
    id: 'terms',
    category: 'Legal',
    title: 'Terms of Service',
    subtitle: 'Effective Date: November 2026 — Usage guidelines for Verify TempMail.',
    icon: Scale,
  },
  '/cookies': {
    id: 'cookies',
    category: 'Legal',
    title: 'Cookie & Storage Policy',
    subtitle: 'Zero advertising cookies. Only essential browser storage needed for your inbox session.',
    icon: Cookie,
  },
  '/abuse': {
    id: 'abuse',
    category: 'Compliance',
    title: 'Anti-Abuse & DMCA Policy',
    subtitle: 'Receive-only disposable infrastructure built strictly against spam and misuse.',
    icon: AlertTriangle,
  },
  '/contact': {
    id: 'contact',
    category: 'Support',
    title: 'Contact & Support',
    subtitle: 'Reach out for custom domain support, API questions, or abuse reporting.',
    icon: Mail,
  },
};

export function normalizeAppPath(pathname = '/') {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
  if (clean === '/blog' || clean.startsWith('/blog/')) {
    return clean;
  }
  return PAGE_META[clean] ? clean : '/';
}

export function handleSpaLinkClick(e, path, onNavigate) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  onNavigate(path);
}

function CodeSnippet({ code }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="relative rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
      <button
        type="button"
        onClick={handleCopy}
        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="p-4 pr-24 text-xs sm:text-[13px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
        {code}
      </pre>
    </div>
  );
}

function PolicySection({ number, title, children }) {
  return (
    <section className="pt-6 first:pt-0">
      <div className="flex items-baseline gap-2.5 mb-2">
        <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
          {number}.
        </span>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
          {title}
        </h2>
      </div>
      <div className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-2.5">
        {children}
      </div>
    </section>
  );
}

export default function InfoPageView({ path, onNavigate, domains = [] }) {
  const normalizedPath = normalizeAppPath(path);
  const meta = PAGE_META[normalizedPath] || PAGE_META['/about'];
  const Icon = meta.icon;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://verifytempmail.com';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'verifytempmail.com';
  const sampleDomain = domains?.[0]?.domain || 'mail.verifytempmail.com';

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('General Support');
  const [contactMsg, setContactMsg] = useState('');
  const [ticketId, setTicketId] = useState('');

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const ref = `VTM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setTicketId(ref);
    setContactName('');
    setContactEmail('');
    setContactTopic('General Support');
    setContactMsg('');
  };

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400"
        >
          <a
            href="/"
            onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
            className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            Home
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-slate-900 dark:text-white font-semibold truncate">{meta.title}</span>
        </nav>

        {/* Standalone Document Card */}
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          {/* Header Banner */}
          <header className="px-6 sm:px-8 py-7 border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                  {meta.category}
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {meta.title}
                </h1>
                <p className="mt-1.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {meta.subtitle}
                </p>
              </div>
            </div>
          </header>

          {/* Body Content */}
          <div className="p-6 sm:p-8 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {normalizedPath === '/about' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <p>
                    <strong className="text-slate-900 dark:text-white">Verify TempMail</strong> ({hostname}) is a privacy-focused disposable email platform designed to keep your personal inbox safe from spam, promotional newsletters, data breaches, and hidden email tracking pixels.
                  </p>
                  <p>
                    Whether you are testing software registration flows, downloading whitepapers, or signing up for online services without exposing your real identity, Verify TempMail provisions a ready-to-use inbox immediately with zero registration.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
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
                      desc: `The primary interface domain (${hostname}) serves only the web application and never sends or receives disposable email.`,
                    },
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col justify-between"
                    >
                      <h2 className="font-bold text-slate-900 dark:text-white mb-1.5 text-[15px]">
                        {card.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {normalizedPath === '/security' && (
              <div className="space-y-5">
                <p>
                  Receiving email from untrusted senders carries privacy and browser security risks. Verify TempMail applies multiple isolation controls before displaying any message:
                </p>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                  {[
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
                  ].map((item) => (
                    <div key={item.title} className="p-4 sm:px-5 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                      <div>
                        <h2 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-[15px]">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {normalizedPath === '/api-docs' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Integrate Verify TempMail into Playwright, Cypress, Selenium, or automated QA workflows:
                  </p>
                  <code className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                    {origin}
                  </code>
                </div>

                <div className="space-y-6">
                  {[
                    {
                      method: 'GET',
                      title: '1. List Available Domains',
                      code: `curl -s ${origin}/api/domains`,
                    },
                    {
                      method: 'POST',
                      title: '2. Create a Disposable Mailbox',
                      code: `curl -X POST ${origin}/api/mailbox/create \\\n  -H "Content-Type: application/json" \\\n  -d '{"username": "qa.verify01", "domain": "${sampleDomain}"}'`,
                    },
                    {
                      method: 'POST',
                      title: '3. Fetch Messages & Extracted OTPs',
                      code: `curl -X POST ${origin}/api/mailbox/messages \\\n  -H "Content-Type: application/json" \\\n  -d '{"provider":"local","address":"qa.verify01@${sampleDomain}","token":"YOUR_TOKEN"}'`,
                    },
                    {
                      method: 'POST',
                      title: '4. Read Full Sanitized Message',
                      code: `curl -X POST ${origin}/api/mailbox/message \\\n  -H "Content-Type: application/json" \\\n  -d '{"provider":"local","address":"qa.verify01@${sampleDomain}","token":"YOUR_TOKEN","messageId":"MSG_ID","blockImages":true}'`,
                    },
                  ].map((ep) => (
                    <div key={ep.title} className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                            ep.method === 'GET'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20'
                              : 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20'
                          }`}
                        >
                          {ep.method}
                        </span>
                        <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                          {ep.title}
                        </h2>
                      </div>
                      <CodeSnippet code={ep.code} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {normalizedPath === '/privacy' && (
              <div className="space-y-6 divide-y divide-slate-100 dark:divide-slate-800">
                <PolicySection number="01" title="Overview">
                  <p>
                    Verify TempMail (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Service&rdquo;) respects your privacy. This Privacy Policy explains what limited technical data is processed when you visit {hostname} and how temporary email data is handled.
                  </p>
                </PolicySection>

                <PolicySection number="02" title="No Account or Personal Identifiers">
                  <p>
                    We do not require account registration and never ask for your name, personal email address, phone number, or billing details.
                  </p>
                </PolicySection>

                <PolicySection number="03" title="Ephemeral Message Storage">
                  <p>
                    Emails delivered to temporary addresses are stored strictly for the duration needed to display them in your inbox and are automatically purged after their expiration window (default 60 minutes for managed domains). You may also delete individual messages or burn your inbox at any time.
                  </p>
                </PolicySection>

                <PolicySection number="04" title="Local Browser Storage">
                  <p>
                    Your active disposable mailbox session and session history (up to 10 recent addresses) are stored in your tab via{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                      sessionStorage
                    </code>{' '}
                    and automatically clear when you close the browser tab. Theme and notification sound preferences are stored locally via{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                      localStorage
                    </code>
                    .
                  </p>
                </PolicySection>

                <PolicySection number="05" title="Your Privacy Rights (GDPR / CCPA)">
                  <p>
                    Because we do not maintain user accounts or permanent personal profiles, you have direct control over your data by deleting messages in-app, burning your temporary inbox, or closing your browser tab. For any privacy inquiries, reach us via the{' '}
                    <a
                      href="/contact"
                      onClick={(e) => handleSpaLinkClick(e, '/contact', onNavigate)}
                      className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                    >
                      Contact &amp; Support
                    </a>{' '}
                    page.
                  </p>
                </PolicySection>
              </div>
            )}

            {normalizedPath === '/terms' && (
              <div className="space-y-6 divide-y divide-slate-100 dark:divide-slate-800">
                <PolicySection number="01" title="Acceptance of Terms">
                  <p>
                    By accessing or using Verify TempMail ({hostname}), you agree to comply with these Terms of Service and all applicable laws.
                  </p>
                </PolicySection>

                <PolicySection number="02" title="Permitted Use">
                  <p>
                    Verify TempMail is intended for protecting personal privacy during online registrations, evaluating trials, and conducting legitimate software QA testing.
                  </p>
                </PolicySection>

                <PolicySection number="03" title="No Permanent Recovery Guarantee">
                  <p>
                    Temporary email addresses are short-lived and may expire or become inaccessible at any time. Do not use disposable addresses for banking, financial services, healthcare portals, government records, or permanent account recovery.
                  </p>
                </PolicySection>

                <PolicySection number="04" title="Prohibited Activities">
                  <p>
                    You must not use the Service for fraud, phishing, harassment, malware distribution, or high-volume automated abuse. Access may be restricted without notice if abusive behavior is detected.
                  </p>
                </PolicySection>

                <PolicySection number="05" title="Limitation of Liability">
                  <p>
                    The Service is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of continuous uptime or permanent message retention.
                  </p>
                </PolicySection>
              </div>
            )}

            {normalizedPath === '/cookies' && (
              <div className="space-y-5">
                <p>
                  Verify TempMail uses <strong className="text-slate-900 dark:text-white">zero advertising, behavioral, or cross-site tracking cookies</strong>. Only essential browser storage required for core inbox functionality is used:
                </p>

                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-4 py-3 font-bold w-48">Key / Storage</th>
                        <th className="px-4 py-3 font-bold w-36">Type</th>
                        <th className="px-4 py-3 font-bold">Purpose</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      <tr>
                        <td className="px-4 py-3 font-mono text-slate-800 dark:text-slate-200">vtm_theme</td>
                        <td className="px-4 py-3 whitespace-nowrap">localStorage</td>
                        <td className="px-4 py-3">Saves your Light or Dark theme selection.</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-mono text-slate-800 dark:text-slate-200">vtm_sound</td>
                        <td className="px-4 py-3 whitespace-nowrap">localStorage</td>
                        <td className="px-4 py-3">Saves your new-email sound alert toggle.</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-mono text-slate-800 dark:text-slate-200">vtm_active_mailbox_v1</td>
                        <td className="px-4 py-3 whitespace-nowrap">sessionStorage</td>
                        <td className="px-4 py-3">Keeps your current disposable inbox active during the open tab session and clears on tab close.</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-mono text-slate-800 dark:text-slate-200">vtm_mailbox_vault_v1</td>
                        <td className="px-4 py-3 whitespace-nowrap">sessionStorage</td>
                        <td className="px-4 py-3">Temporarily keeps up to 10 recent addresses in the current tab session and clears on tab close.</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-mono text-slate-800 dark:text-slate-200">vtm_admin</td>
                        <td className="px-4 py-3 whitespace-nowrap">HttpOnly Cookie</td>
                        <td className="px-4 py-3">Used strictly on administrator routes for authenticated sessions.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {normalizedPath === '/abuse' && (
              <div className="space-y-5">
                <p>
                  Verify TempMail operates a strict anti-abuse and DMCA compliance policy:
                </p>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                  {[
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
                  ].map((item) => (
                    <div key={item.title} className="p-4 sm:px-5 flex items-start gap-3">
                      <FileText className="w-4 h-4 text-indigo-500 shrink-0 mt-1" />
                      <div>
                        <h2 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-[15px]">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {normalizedPath === '/contact' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                {/* Left: Direct Support Channels */}
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Need help with Verify TempMail, have a privacy question, or want to report abuse? Send us a message or reach out directly below.
                  </p>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      General Support
                    </p>
                    <a
                      href={`mailto:support@${hostname}`}
                      className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline break-all"
                    >
                      <span>support@{hostname}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Abuse &amp; DMCA
                    </p>
                    <a
                      href={`mailto:abuse@${hostname}`}
                      className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline break-all"
                    >
                      <span>abuse@{hostname}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>

                  <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    For abuse reports, please include the temporary recipient address and approximate date/time so our team can locate and purge logs promptly.
                  </div>
                </div>

                {/* Right: Clean Contact Form */}
                <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-5 sm:p-6">
                  {ticketId ? (
                    <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 space-y-3">
                      <div className="flex items-center gap-2 font-bold text-base">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <span>Message Received ({ticketId})</span>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed">
                        Thank you for reaching out. Your reference ID is{' '}
                        <span className="font-mono font-bold">{ticketId}</span>. You can also email{' '}
                        <span className="font-mono font-semibold">support@{hostname}</span> directly with this reference.
                      </p>
                      <button
                        type="button"
                        onClick={() => setTicketId('')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                      >
                        Send Another Message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Name
                          </label>
                          <input
                            type="text"
                            required
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="Your name"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Email Address
                          </label>
                          <input
                            type="email"
                            required
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Subject
                        </label>
                        <select
                          value={contactTopic}
                          onChange={(e) => setContactTopic(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        >
                          <option value="General Support">General Support</option>
                          <option value="Privacy & Data Request">Privacy &amp; Data Request</option>
                          <option value="Abuse or Spam Report">Abuse or Spam Report</option>
                          <option value="Partnership / Other">Partnership / Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Message
                        </label>
                        <textarea
                          required
                          rows={4}
                          value={contactMsg}
                          onChange={(e) => setContactMsg(e.target.value)}
                          placeholder="How can we help you?"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
                      >
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
