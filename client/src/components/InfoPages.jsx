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
    title: 'Security & Zero-Logs Architecture',
    subtitle: 'How we isolate untrusted HTML, block tracking pixels, and keep your identity private.',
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
    subtitle: 'Last updated: November 2026 — Clear, transparent data minimization.',
    icon: ShieldCheck,
  },
  '/terms': {
    id: 'terms',
    title: 'Terms of Service',
    subtitle: 'Rules and acceptable use guidelines for Verify TempMail.',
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
    title: 'Anti-Abuse & Acceptable Use',
    subtitle: 'Receive-only disposable infrastructure designed strictly against spam and misuse.',
    icon: AlertTriangle,
  },
  '/contact': {
    id: 'contact',
    title: 'Contact & Support',
    subtitle: 'Need help with custom domains, API integration, or abuse reporting?',
    icon: Mail,
  },
};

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

export default function InfoPageView({ path, onNavigate }) {
  const meta = PAGE_META[path] || PAGE_META['/about'];
  const Icon = meta.icon;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://verifytempmail.com';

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
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-500" />
            <span>Back to Live Inbox</span>
          </button>

          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Verify TempMail / <span className="text-slate-900 dark:text-white font-semibold">{meta.title}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <div className="sticky top-24 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm">
              <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Documentation & Legal
              </p>
              <nav className="space-y-1">
                {Object.entries(PAGE_META).map(([route, item]) => {
                  const NavIcon = item.icon;
                  const active = route === path;
                  return (
                    <button
                      key={route}
                      onClick={() => onNavigate(route)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <NavIcon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                      <span className="truncate">{item.title}</span>
                    </button>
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
              {path === '/about' && (
                <>
                  <p>
                    <strong>Verify TempMail</strong> is a modern disposable email platform built to protect your personal inbox from spam, unwanted newsletters, data breaches, and aggressive marketing trackers.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {[
                      {
                        title: 'Built for Instant Verification',
                        desc: 'Instead of hunting through cluttered HTML emails, Verify TempMail automatically parses 4–8 digit OTP codes and confirmation links into a 1-click copy bar.',
                      },
                      {
                        title: 'Multi-Domain Redundancy',
                        desc: 'Supports dedicated custom receiving domains alongside redundant cloud MX pools so emails arrive in seconds.',
                      },
                      {
                        title: 'Zero Sign-Up Friction',
                        desc: 'No account registration, no password required, and no personal phone verification needed to start using a disposable mailbox.',
                      },
                      {
                        title: 'Strict UI Domain Isolation',
                        desc: 'Our primary web interface domain serves exclusively the web application and never sends or receives temporary mail traffic.',
                      },
                    ].map((card) => (
                      <div
                        key={card.title}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                      >
                        <h3 className="font-bold text-slate-900 dark:text-white mb-1">{card.title}</h3>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{card.desc}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {path === '/security' && (
                <>
                  <p>
                    Opening unknown emails can expose your browser to tracking pixels, malicious scripts, and phishing links. Verify TempMail enforces defense-in-depth at every layer:
                  </p>
                  <ul className="space-y-3">
                    {[
                      'Server-Side & Client-Side HTML Sanitization: Every incoming HTML body is scrubbed of <script>, <iframe>, <object>, <form>, javascript: URLs, and inline event handlers before rendering.',
                      'Strict Iframe Sandboxing: Email HTML renders inside an isolated iframe sandbox so email markup can never access your localStorage tokens or parent DOM.',
                      'External Tracking Pixel Blocker: Remote images are blocked by default ("Images Blocked" mode) so senders cannot log your IP address or open-time.',
                      'Receive-Only Architecture: Temporary addresses cannot send outbound email, preventing spam or impersonation abuse.',
                      'Automatic Ephemeral Expiration: Temporary messages and custom-domain mailboxes automatically expire and are purged after their TTL window.',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {path === '/api-docs' && (
                <>
                  <p>
                    Integrate Verify TempMail into your automated Playwright, Cypress, or CI pipelines using these JSON endpoints:
                  </p>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                        1. Fetch Active Domains
                      </h3>
                      <CodeSnippet code={`curl -s ${origin}/api/domains`} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                        2. Provision a Disposable Mailbox
                      </h3>
                      <CodeSnippet
                        code={`curl -X POST ${origin}/api/mailbox/create \\\n  -H "Content-Type: application/json" \\\n  -d '{"username": "qa.verify01"}'`}
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                        3. Poll Messages & Auto-Extracted OTPs
                      </h3>
                      <CodeSnippet
                        code={`curl -X POST ${origin}/api/mailbox/messages \\\n  -H "Content-Type: application/json" \\\n  -d '{"provider":"local","address":"qa.verify01@yourdomain.com","token":"..."}'`}
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                        4. Generate SVG QR Code
                      </h3>
                      <CodeSnippet code={`curl -s "${origin}/api/qr?text=qa.verify01@yourdomain.com"`} />
                    </div>
                  </div>
                </>
              )}

              {path === '/privacy' && (
                <>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Information We Do Not Collect</h2>
                  <p>
                    Verify TempMail does not require registration and does not collect your real name, primary email address, phone number, or payment information.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Temporary Email Data & Retention</h2>
                  <p>
                    Messages delivered to your temporary address are stored strictly to display your inbox and automatically expire based on the active retention TTL (default 60 minutes for managed domains). Deleted messages are purged immediately.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Browser Local Storage</h2>
                  <p>
                    Your active mailbox address, session token, recent mailbox vault, theme preference, and sound alert setting are saved locally inside your browser&apos;s <code className="font-mono">localStorage</code> so you can refresh without losing your inbox.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Third-Party Cloud Pools</h2>
                  <p>
                    When you choose an external cloud pool domain (such as Mail.tm or GuerrillaMail), email delivery and retention on that address are also governed by the respective upstream provider&apos;s infrastructure.
                  </p>
                </>
              )}

              {path === '/terms' && (
                <>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Intended Purpose</h2>
                  <p>
                    Verify TempMail provides temporary, disposable email addresses for software QA testing, protecting personal privacy during online sign-ups, and avoiding marketing spam.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. No Permanent Storage Guarantee</h2>
                  <p>
                    Disposable mailboxes are ephemeral by design. Never use a temporary email address for banking, healthcare, government portals, legal documents, or accounts requiring long-term password recovery.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Prohibited Conduct</h2>
                  <p>
                    You agree not to use Verify TempMail for fraud, harassment, phishing, automated credential stuffing, or any unlawful activity. We reserve the right to block abusive traffic and purge violating mailboxes.
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Disclaimer of Warranty</h2>
                  <p>
                    The service is provided &ldquo;as is&rdquo; without warranties of uninterrupted delivery or permanent retention.
                  </p>
                </>
              )}

              {path === '/cookies' && (
                <>
                  <p>
                    Verify TempMail uses <strong>zero advertising, analytics, or cross-site tracking cookies</strong>. We only use essential browser storage to make the app work reliably:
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
                          <td className="px-4 py-3">Remembers Light or Dark theme preference.</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono">vtm_sound</td>
                          <td className="px-4 py-3">localStorage</td>
                          <td className="px-4 py-3">Remembers whether new-mail chime alerts are enabled.</td>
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

              {path === '/abuse' && (
                <>
                  <p>
                    Verify TempMail maintains a strict anti-abuse stance so legitimate users and developers enjoy high deliverability and safe verification:
                  </p>
                  <ul className="space-y-3">
                    {[
                      'Receive-Only Architecture: Users cannot send emails from Verify TempMail, eliminating outbound spam, spoofing, or phishing transmission.',
                      'No Main-Domain Mail Processing: The primary web interface domain rejects all inbound SMTP / API mailbox creation.',
                      'Automated Expiry: All temporary messages are automatically deleted after their configured retention window.',
                      'Abuse & Takedown Reports: If you believe a disposable domain or message violates applicable law, please report the exact recipient address and timestamp via our Contact page.',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <FileText className="w-4 h-4 text-indigo-500 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {path === '/contact' && (
                <>
                  <p>
                    Have questions about custom domain routing, developer API usage, or abuse reporting? Send us a message below:
                  </p>

                  {ticketId ? (
                    <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 space-y-2">
                      <div className="flex items-center gap-2 font-bold text-base">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        Inquiry Recorded ({ticketId})
                      </div>
                      <p className="text-xs sm:text-sm">
                        Thank you! Your reference ID is <span className="font-mono font-bold">{ticketId}</span>. For urgent domain or abuse matters, keep this reference ID handy.
                      </p>
                      <button
                        onClick={() => setTicketId('')}
                        className="mt-2 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        Send Another Message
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
