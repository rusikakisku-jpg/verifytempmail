import React, { useState } from 'react';
import {
  ArrowLeft,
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
} from 'lucide-react';

export const PAGE_META = {
  '/about': {
    id: 'about',
    title: 'About Verify TempMail',
    subtitle: 'Privacy-first disposable email engineered for speed, security, and instant OTP verification.',
    icon: Info,
  },
  '/security': {
    id: 'security',
    title: 'Security & Zero-Logs',
    subtitle: 'How we isolate untrusted HTML, block tracking pixels, and protect your identity.',
    icon: Lock,
  },
  '/api-docs': {
    id: 'api-docs',
    title: 'Developer REST API',
    subtitle: 'Automate QA sign-ups, OTP extraction, and integration testing with clean JSON endpoints.',
    icon: Code2,
  },
  '/privacy': {
    id: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'Effective Date: November 2026 — Clear, transparent data minimization.',
    icon: ShieldCheck,
  },
  '/terms': {
    id: 'terms',
    title: 'Terms of Service',
    subtitle: 'Effective Date: November 2026 — Usage guidelines for Verify TempMail.',
    icon: Scale,
  },
  '/cookies': {
    id: 'cookies',
    title: 'Cookie & Storage Policy',
    subtitle: 'Zero advertising cookies. Only essential local preferences stored on your device.',
    icon: Cookie,
  },
  '/abuse': {
    id: 'abuse',
    title: 'Anti-Abuse & DMCA Policy',
    subtitle: 'Receive-only disposable infrastructure built strictly against spam and misuse.',
    icon: AlertTriangle,
  },
  '/contact': {
    id: 'contact',
    title: 'Contact & Support',
    subtitle: 'Reach out for custom domain support, API questions, or abuse reporting.',
    icon: Mail,
  },
};

export function normalizeAppPath(pathname = '/') {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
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
    <div className="relative group rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
      <button
        type="button"
        onClick={handleCopy}
        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="p-4 pr-24 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
        {code}
      </pre>
    </div>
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
  const [contactTopic, setContactTopic] = useState('General Inquiry');
  const [contactMsg, setContactMsg] = useState('');
  const [ticketId, setTicketId] = useState('');

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const ref = `VTM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setTicketId(ref);
    setContactName('');
    setContactEmail('');
    setContactMsg('');
  };

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-500" />
            <span>Back to Live Inbox</span>
          </a>

          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            <a
              href="/"
              onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
              className="hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Verify TempMail
            </a>{' '}
            / <span className="text-slate-900 dark:text-white font-semibold">{meta.title}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <div className="sticky top-24 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm">
              <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Important Pages
              </p>
              <nav className="space-y-1">
                {Object.entries(PAGE_META).map(([route, item]) => {
                  const NavIcon = item.icon;
                  const active = route === normalizedPath;
                  return (
                    <a
                      key={route}
                      href={route}
                      onClick={(e) => handleSpaLinkClick(e, route, onNavigate)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <NavIcon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                      <span className="truncate">{item.title}</span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Main Page Content */}
          <article className="lg:col-span-9 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft overflow-hidden">
            {/* Hero Header */}
            <div className="px-6 sm:px-8 py-7 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
              <div className="w-11 h-11 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {meta.title}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                {meta.subtitle}
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-6 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {normalizedPath === '/about' && (
                <>
                  <p>
                    <strong>Verify TempMail</strong> ({hostname}) is a privacy-focused disposable email platform designed to keep your personal inbox safe from spam, promotional newsletters, data breaches, and hidden email tracking pixels.
                  </p>
                  <p>
                    Whether you are testing software registration flows, downloading whitepapers, or signing up for online services without exposing your real identity, Verify TempMail provisions a ready-to-use inbox immediately with zero registration.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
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
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                      >
                        <h2 className="font-bold text-slate-900 dark:text-white mb-1 text-base">{card.title}</h2>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{card.desc}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {normalizedPath === '/security' && (
                <>
                  <p>
                    Receiving email from untrusted senders carries privacy and browser security risks. Verify TempMail applies multiple isolation controls before displaying any message:
                  </p>
                  <ul className="space-y-3.5">
                    {[
                      'Dual-Layer HTML Sanitization: Incoming HTML is stripped of <script>, <iframe>, <object>, <embed>, <form>, javascript: links, and inline event handlers on both the backend and client.',
                      'Sandboxed Message Rendering: Email bodies render inside an isolated iframe sandbox so untrusted markup cannot read localStorage or interact with the main application.',
                      'Default Tracker Pixel Blocking: External images are blocked by default ("Trackers Blocked" mode) so senders cannot harvest your IP address or open timestamp.',
                      'Receive-Only Architecture: Temporary addresses cannot transmit outbound mail, eliminating spam relay or spoofing risks.',
                      'Automatic Ephemeral Expiry: Temporary mailboxes and messages expire automatically based on the configured retention TTL.',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {normalizedPath === '/api-docs' && (
                <>
                  <p>
                    Integrate Verify TempMail into Playwright, Cypress, Selenium, or automated QA workflows using our JSON endpoints at <code className="font-mono font-semibold">{origin}</code>:
                  </p>
                  <div className="space-y-4">
                    <div>
                      <h2 className="font-bold text-slate-900 dark:text-white mb-2 text-base">
                        1. List Available Domains
                      </h2>
                      <CodeSnippet code={`curl -s ${origin}/api/domains`} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 dark:text-white mb-2 text-base">
                        2. Create a Disposable Mailbox
                      </h2>
                      <CodeSnippet
                        code={`curl -X POST ${origin}/api/mailbox/create \\\n  -H "Content-Type: application/json" \\\n  -d '{"username": "qa.verify01", "domain": "${sampleDomain}"}'`}
                      />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 dark:text-white mb-2 text-base">
                        3. Fetch Messages & Extracted OTPs
                      </h2>
                      <CodeSnippet
                        code={`curl -X POST ${origin}/api/mailbox/messages \\\n  -H "Content-Type: application/json" \\\n  -d '{"provider":"local","address":"qa.verify01@${sampleDomain}","token":"YOUR_TOKEN"}'`}
                      />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 dark:text-white mb-2 text-base">
                        4. Read Full Sanitized Message
                      </h2>
                      <CodeSnippet
                        code={`curl -X POST ${origin}/api/mailbox/message \\\n  -H "Content-Type: application/json" \\\n  -d '{"provider":"local","address":"qa.verify01@${sampleDomain}","token":"YOUR_TOKEN","messageId":"MSG_ID","blockImages":true}'`}
                      />
                    </div>
                  </div>
                </>
              )}

              {normalizedPath === '/privacy' && (
                <>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Overview</h2>
                  <p>
                    Verify TempMail (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Service&rdquo;) respects your privacy. This Privacy Policy explains what limited technical data is processed when you visit {hostname} and how temporary email data is handled.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. No Account or Personal Identifiers</h2>
                  <p>
                    We do not require account registration and never ask for your name, personal email address, phone number, or billing details.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Ephemeral Message Storage</h2>
                  <p>
                    Emails delivered to temporary addresses are stored strictly for the duration needed to display them in your inbox and are automatically purged after their expiration window (default 60 minutes for managed domains). You may also delete individual messages or burn your inbox at any time.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Local Browser Storage</h2>
                  <p>
                    Your active disposable mailbox session, local vault history (up to 10 recent addresses), theme choice, and sound preference are stored locally on your device via <code className="font-mono">localStorage</code>. Clearing your browser storage removes them permanently.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Your Privacy Rights (GDPR / CCPA)</h2>
                  <p>
                    Because we do not maintain user accounts or permanent personal profiles, you have direct control over your data by deleting messages in-app and clearing browser storage. For any privacy inquiries, reach us via the{' '}
                    <a
                      href="/contact"
                      onClick={(e) => handleSpaLinkClick(e, '/contact', onNavigate)}
                      className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                    >
                      Contact & Support
                    </a>{' '}
                    page.
                  </p>
                </>
              )}

              {normalizedPath === '/terms' && (
                <>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Acceptance of Terms</h2>
                  <p>
                    By accessing or using Verify TempMail ({hostname}), you agree to comply with these Terms of Service and all applicable laws.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Permitted Use</h2>
                  <p>
                    Verify TempMail is intended for protecting personal privacy during online registrations, evaluating trials, and conducting legitimate software QA testing.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. No Permanent Recovery Guarantee</h2>
                  <p>
                    Temporary email addresses are short-lived and may expire or become inaccessible at any time. Do not use disposable addresses for banking, financial services, healthcare portals, government records, or permanent account recovery.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Prohibited Activities</h2>
                  <p>
                    You must not use the Service for fraud, phishing, harassment, malware distribution, or high-volume automated abuse. Access may be restricted without notice if abusive behavior is detected.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Limitation of Liability</h2>
                  <p>
                    The Service is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of continuous uptime or permanent message retention.
                  </p>
                </>
              )}

              {normalizedPath === '/cookies' && (
                <>
                  <p>
                    Verify TempMail uses <strong>zero advertising, behavioral, or cross-site tracking cookies</strong>. We only use essential browser storage required for core functionality:
                  </p>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200">
                        <tr>
                          <th className="px-4 py-3 font-bold">Key / Storage</th>
                          <th className="px-4 py-3 font-bold">Type</th>
                          <th className="px-4 py-3 font-bold">Purpose</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        <tr>
                          <td className="px-4 py-3 font-mono">vtm_theme</td>
                          <td className="px-4 py-3">localStorage</td>
                          <td className="px-4 py-3">Saves your Light or Dark theme selection.</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono">vtm_sound</td>
                          <td className="px-4 py-3">localStorage</td>
                          <td className="px-4 py-3">Saves your new-email sound alert toggle.</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono">vtm_active_mailbox_v1</td>
                          <td className="px-4 py-3">localStorage</td>
                          <td className="px-4 py-3">Keeps your current disposable inbox active across refreshes.</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono">vtm_mailbox_vault_v1</td>
                          <td className="px-4 py-3">localStorage</td>
                          <td className="px-4 py-3">Stores up to 10 recent disposable addresses locally on your device.</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono">vtm_admin</td>
                          <td className="px-4 py-3">HttpOnly Cookie</td>
                          <td className="px-4 py-3">Used strictly on /admin for authenticated administrator sessions.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {normalizedPath === '/abuse' && (
                <>
                  <p>
                    Verify TempMail operates a strict anti-abuse and DMCA compliance policy:
                  </p>
                  <ul className="space-y-3">
                    {[
                      'Receive-Only Architecture: Users cannot send emails from any disposable address on Verify TempMail, preventing outbound spam or phishing campaigns.',
                      'Primary Domain Isolation: The main website domain does not accept inbound or outbound temporary email traffic.',
                      'Automatic Purge: All disposable mailboxes and incoming messages expire automatically after their retention window.',
                      'Reporting Abuse or DMCA Notices: Send the affected disposable address, timestamp, and relevant details via our Contact page so administrators can inspect and purge violating records immediately.',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <FileText className="w-4 h-4 text-indigo-500 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {normalizedPath === '/contact' && (
                <>
                  <p>
                    Have questions regarding API integration, custom MX domains, privacy requests, or abuse reporting? Use the form below or reach out directly.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">General & Technical Support</p>
                      <a
                        href={`mailto:support@${hostname}`}
                        className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        support@{hostname}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Abuse & Security Reports</p>
                      <a
                        href={`mailto:abuse@${hostname}`}
                        className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        abuse@{hostname}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {ticketId ? (
                    <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 space-y-2">
                      <div className="flex items-center gap-2 font-bold text-base">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        Inquiry Prepared ({ticketId})
                      </div>
                      <p className="text-xs sm:text-sm">
                        Your reference ID is <span className="font-mono font-bold">{ticketId}</span>. For direct email follow-up, please also write to <span className="font-mono font-semibold">support@{hostname}</span> with this reference ID.
                      </p>
                      <button
                        type="button"
                        onClick={() => setTicketId('')}
                        className="mt-2 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        Send Another Inquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4 max-w-xl">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1">Your Name</label>
                          <input
                            type="text"
                            required
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="Alex Verma"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1">Reply Email</label>
                          <input
                            type="email"
                            required
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Topic</label>
                        <select
                          value={contactTopic}
                          onChange={(e) => setContactTopic(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                        >
                          <option>General Inquiry</option>
                          <option>API & QA Integration</option>
                          <option>Custom Domain / MX Support</option>
                          <option>Abuse / Security Report</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Message</label>
                        <textarea
                          required
                          rows={4}
                          value={contactMsg}
                          onChange={(e) => setContactMsg(e.target.value)}
                          placeholder="Describe your question or report..."
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20"
                      >
                        <Send className="w-4 h-4" />
                        Submit Message
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
