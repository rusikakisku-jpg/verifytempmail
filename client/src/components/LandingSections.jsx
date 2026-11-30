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
} from 'lucide-react';

const FEATURES = [
  {
    icon: KeyRound,
    title: 'Instant OTP Auto-Detection',
    desc: 'Automatically scans incoming emails for 4–8 digit verification codes and activation links so you can copy them in one click.',
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    icon: ShieldCheck,
    title: 'XSS-Safe & Tracker Shield',
    desc: 'Every email is server-sanitized and rendered inside a strict sandbox frame with one-click external tracking pixel blocking.',
    color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  },
  {
    icon: Zap,
    title: 'Multi-Cloud Real Domains',
    desc: 'Powered by redundant real disposable MX pools with automatic failover so verification emails arrive reliably in seconds.',
    color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
  },
  {
    icon: Layers,
    title: 'Multi-Inbox Session Vault',
    desc: 'Generate multiple disposable identities for different sign-ups and switch between your active sessions anytime.',
    color: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20',
  },
  {
    icon: QrCode,
    title: 'QR Code Mobile Handoff',
    desc: 'Signing up on your phone? Scan the crisp offline QR code right from your desktop to transfer your temp address instantly.',
    color: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20',
  },
  {
    icon: Code2,
    title: 'REST API & Self-Host SMTP',
    desc: 'Includes clean JSON endpoints for QA automation plus an optional built-in SMTP server for your own custom domains.',
    color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  },
];

const FAQS = [
  {
    q: 'Are emails received on Verify TempMail real?',
    a: 'Yes! Verify TempMail connects directly to live disposable mail infrastructure with real MX records, meaning you can receive real sign-up confirmations, newsletters, and OTP codes from websites.',
  },
  {
    q: 'How does the OTP auto-extractor work?',
    a: 'Whenever a message arrives, Verify TempMail scans the subject and body for verification codes and confirmation links, surfacing a green 1-click Copy OTP badge right in your inbox list.',
  },
  {
    q: 'Can I choose my own custom username or domain?',
    a: 'Yes. Click "Custom Alias / Domain" to enter your preferred prefix and choose from our pool of active domains.',
  },
  {
    q: 'Is it safe to open HTML emails here?',
    a: 'Yes. All incoming HTML is scrubbed of scripts and unsafe attributes before rendering inside an isolated iframe. You can also keep "Images Blocked" enabled to block hidden tracking pixels.',
  },
  {
    q: 'Should I use a temporary email for important accounts?',
    a: 'No. Temporary inboxes are designed for privacy, trials, downloads, and QA testing. Always use your permanent email for banking, legal, or long-term accounts.',
  },
];

export default function LandingSections({ onOpenApi, onOpenLegal }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      {/* Trust Strip */}
      <section className="py-6 border-y border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { label: 'Zero Signup Required', icon: CheckCircle2 },
            { label: 'Auto OTP Extraction', icon: KeyRound },
            { label: 'Sandboxed HTML View', icon: Lock },
            { label: '100% Free Forever', icon: Zap },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Built for Speed & Privacy
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Everything you expect from a modern Temp Mail
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              No intrusive ads, no cluttered screens—just a fast, reliable inbox built for instant verification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-indigo-500/40 dark:hover:border-indigo-500/40 transition-all shadow-sm hover:shadow-md"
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
              Verify in 3 effortless steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Copy Your Temp Address',
                desc: 'An encrypted disposable email is ready the moment you open Verify TempMail—or customize your own alias.',
              },
              {
                step: '02',
                title: 'Sign Up Anywhere',
                desc: 'Paste the address into registration forms, free trials, Wi-Fi portals, or newsletter gates.',
              },
              {
                step: '03',
                title: 'Grab OTP & Burn Inbox',
                desc: 'Copy your extracted verification code in 1 click, then burn your temporary address to leave zero footprint.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6"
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

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">Verify TempMail</span>
            <span className="text-xs text-slate-400">• Instant Disposable Email</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            <button onClick={() => onOpenLegal('privacy')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Privacy Policy
            </button>
            <button onClick={() => onOpenLegal('terms')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Terms of Use
            </button>
            <button onClick={onOpenApi} className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Developer API & Custom Domain
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
