import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Sparkles,
  Trash2,
  ArrowRightLeft,
  Server,
  ShieldCheck,
  AtSign,
} from 'lucide-react';
import { formatRelativeTime } from '../utils/time';

function ModalShell({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
            {subtitle && <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function CustomAliasModal({ open, onClose, domains, onCreateCustom, loading }) {
  const [username, setUsername] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && domains.length > 0 && !selectedDomain) {
      setSelectedDomain(domains[0].domain);
    }
    if (open) setError('');
  }, [open, domains, selectedDomain]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (username.trim() && clean.length < 3) {
      setError('Alias must be at least 3 valid characters (a-z, 0-9, ., _, -).');
      return;
    }
    const domainObj = domains.find((d) => d.domain === selectedDomain);
    try {
      await onCreateCustom({
        username: clean,
        domain: selectedDomain,
        provider: domainObj?.provider || '',
      });
      setUsername('');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create custom mailbox.');
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Custom Email Alias & Domain"
      subtitle="Choose your preferred handle and pick from active real-time domains."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Username / Prefix (leave blank for random)
          </label>
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500">
            <AtSign className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. alex.verify99"
              className="w-full bg-transparent text-sm font-mono text-slate-900 dark:text-white outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Select Active Domain
          </label>
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          >
            {domains.map((d) => (
              <option key={d.domain} value={d.domain}>
                @{d.domain} — {d.label}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-md shadow-indigo-600/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Creating...' : 'Create Mailbox'}</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function QrModal({ open, onClose, address, onCopy }) {
  const [copied, setCopied] = useState(false);

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Scan to Use on Mobile"
      subtitle="Open your phone camera or QR scanner to copy this disposable address."
      maxWidth="max-w-sm"
    >
      <div className="flex flex-col items-center text-center">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm mb-4">
          {address && (
            <img
              src={`/api/qr?text=${encodeURIComponent(address)}`}
              alt={`QR Code for ${address}`}
              className="w-48 h-48"
            />
          )}
        </div>
        <p className="font-mono text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 break-all bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl w-full mb-4">
          {address}
        </p>
        <button
          onClick={() => {
            onCopy(address);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied!' : 'Copy Address'}</span>
        </button>
      </div>
    </ModalShell>
  );
}

export function HistoryModal({ open, onClose, history, activeAddress, onSwitch, onRemove, onClear }) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Saved Mailbox Vault"
      subtitle="Switch seamlessly between your recent temporary addresses (stored locally in your browser)."
    >
      {history.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
          No saved mailboxes yet.
        </p>
      ) : (
        <div className="space-y-2.5">
          {history.map((item) => {
            const isCurrent = item.address === activeAddress;
            return (
              <div
                key={item.address}
                className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
                  isCurrent
                    ? 'border-indigo-500/40 bg-indigo-50/70 dark:bg-indigo-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.address}
                    </span>
                    {isCurrent && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-indigo-600 text-white shrink-0">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.provider} • Created {formatRelativeTime(item.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!isCurrent && (
                    <button
                      onClick={() => {
                        onSwitch(item);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                    >
                      <ArrowRightLeft className="w-3 h-3" />
                      Use
                    </button>
                  )}
                  <button
                    onClick={() => onRemove(item.address)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    title="Remove from vault"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="pt-3 flex justify-end">
            <button
              onClick={onClear}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
            >
              Clear Vault History
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

export function ApiModal({ open, onClose }) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://verifytempmail.com';

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Verify TempMail REST API & Custom Domain MX"
      subtitle="Automate QA signup tests or attach your own custom domain with built-in SMTP."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300">
        <div>
          <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <Server className="w-4 h-4 text-indigo-500" />
            1. Create a Disposable Mailbox via API
          </h4>
          <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
{`curl -X POST ${origin}/api/mailbox/create \\
  -H "Content-Type: application/json" \\
  -d '{"username": "qa.test01"}'`}
          </pre>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 dark:text-white mb-2">
            2. Poll Inbox & Extracted OTPs
          </h4>
          <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
{`curl -X POST ${origin}/api/mailbox/messages \\
  -H "Content-Type: application/json" \\
  -d '{"provider":"mailtm","address":"...","token":"..."}'`}
          </pre>
        </div>

        <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/25">
          <h4 className="font-bold text-indigo-900 dark:text-indigo-200 mb-1 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Launch With Your Own Domain (Cloudflare Email Routing)
          </h4>
          <p className="text-xs leading-relaxed text-indigo-800 dark:text-indigo-300">
            Verify TempMail runs natively on Cloudflare Workers + D1 + Email Routing. Add your temp mail domains in the Admin Panel and route their Catch-all email rule to this Worker.
          </p>
        </div>
      </div>
    </ModalShell>
  );
}

export function LegalModal({ open, onClose, initialTab = 'privacy' }) {
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Trust, Privacy & Terms"
      subtitle="Verify TempMail — Privacy-first disposable email policy."
      maxWidth="max-w-xl"
    >
      <div className="flex gap-2 mb-4 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'privacy', label: 'Privacy Policy' },
          { id: 'terms', label: 'Terms of Use' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'privacy' ? (
        <div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            <strong>Zero Personal Registration:</strong> Verify TempMail does not ask for your name, phone number, or primary email address.
          </p>
          <p>
            <strong>Local Browser Vault:</strong> Your temporary mailbox session tokens are saved strictly in your browser&apos;s{' '}
            <code className="font-mono">localStorage</code> so only you can reopen recent inboxes.
          </p>
          <p>
            <strong>Tracker & Script Sanitization:</strong> Incoming HTML messages are stripped of JavaScript, event handlers, and optional external tracking pixels before rendering inside an isolated sandbox.
          </p>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            <strong>Permitted Usage:</strong> Verify TempMail is built for software QA testing, protecting personal privacy during sign-ups, and avoiding marketing spam.
          </p>
          <p>
            <strong>Temporary Retention:</strong> Disposable mailboxes and messages expire automatically. Never use temporary addresses for banking, government IDs, or permanent account recovery.
          </p>
          <p>
            <strong>Abuse Prevention:</strong> Automated abuse, phishing, or illegal activity is strictly prohibited.
          </p>
        </div>
      )}
    </ModalShell>
  );
}
