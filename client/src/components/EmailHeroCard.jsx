import React, { useState } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  SlidersHorizontal,
  QrCode,
  Flame,
  Sparkles,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Zap,
  Lock,
} from 'lucide-react';

export default function EmailHeroCard({
  mailbox,
  loadingMailbox,
  refreshing,
  countdown,
  autoRefresh,
  unreadCount,
  totalCount = 0,
  onCopyAddress,
  onRandomize,
  onOpenCustom,
  onOpenQr,
  onManualRefresh,
  onToggleAutoRefresh,
  onSimulateEmail,
  simulating,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!mailbox?.address) return;
    onCopyAddress(mailbox.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const providerBadge =
    mailbox?.provider === 'mailtm'
      ? 'Cloud MX Pool'
      : mailbox?.provider === 'guerrilla'
      ? 'Global Backup MX'
      : 'Dedicated Edge MX';

  const progressPct = autoRefresh ? Math.max(8, ((6 - countdown) / 6) * 100) : 0;

  return (
    <section id="top" className="relative pt-7 pb-6 sm:pt-10 sm:pb-8 overflow-hidden">
      {/* Precision Aurora Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 -top-28 -z-10 flex justify-center">
        <div className="h-80 w-[56rem] rounded-full bg-gradient-to-r from-indigo-500/20 via-emerald-400/10 to-cyan-500/20 blur-3xl dark:from-indigo-500/15 dark:via-emerald-500/10 dark:to-sky-500/15" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Professional Headline */}
        <div className="text-center max-w-3xl mx-auto mb-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3.5">
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              Auto OTP Extraction
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="inline-flex items-center gap-1">
              <Lock className="w-3 h-3 text-indigo-500" />
              Zero Sign-Up
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span>Tracker Shield</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Disposable Email Built for{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-500 dark:from-indigo-400 dark:via-sky-400 dark:to-emerald-400 bg-clip-text text-transparent">
              Instant Verification
            </span>
          </h1>
          <p className="mt-2.5 text-xs sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Keep your real inbox clean. Generate a private temporary address in milliseconds, copy 1-click OTP codes, and burn it anytime.
          </p>
        </div>

        {/* Pro Command Console Card */}
        <div className="relative rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft dark:shadow-glow overflow-hidden">
          {/* Animated Auto-Sync Top Line */}
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-500 transition-all duration-700"
              style={{ width: `${autoRefresh ? progressPct : 0}%` }}
            />
          </div>

          <div className="p-4 sm:p-6 lg:p-7">
            {/* Top Telemetry Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 px-2.5 py-1 rounded-lg">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Active Inbox
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                  <Zap className="w-3 h-3 text-amber-500" />
                  {providerBadge}
                </span>
                {unreadCount > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                    {unreadCount} Unread
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="hidden sm:inline text-slate-400 font-medium">
                  {totalCount} {totalCount === 1 ? 'message' : 'messages'}
                </span>
                <button
                  onClick={onToggleAutoRefresh}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold transition-colors"
                  title={autoRefresh ? 'Pause auto-refresh' : 'Resume auto-refresh'}
                >
                  {autoRefresh ? (
                    <>
                      <Pause className="w-3 h-3 text-indigo-500" />
                      <span>Auto-sync {countdown}s</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 text-slate-400" />
                      <span>Sync Paused</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Address Bar + Primary CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 flex items-center rounded-xl sm:rounded-2xl border border-slate-300/90 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-3 shrink-0" />
                {loadingMailbox ? (
                  <div className="flex items-center gap-2 text-slate-400 text-sm sm:text-base font-mono">
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                    <span>Generating disposable address...</span>
                  </div>
                ) : (
                  <input
                    type="text"
                    readOnly
                    value={mailbox?.address || ''}
                    onClick={(e) => e.target.select()}
                    aria-label="Your temporary email address"
                    className="w-full bg-transparent font-mono text-sm sm:text-lg font-bold text-slate-900 dark:text-white outline-none select-all truncate"
                  />
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleCopy}
                  disabled={loadingMailbox || !mailbox?.address}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl sm:rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 text-white font-semibold text-sm sm:text-base shadow-md shadow-indigo-600/25 transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                <button
                  onClick={onOpenQr}
                  disabled={!mailbox?.address}
                  className="p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                  title="QR Code for Mobile"
                  aria-label="Show QR Code"
                >
                  <QrCode className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Action Toolbar */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={onManualRefresh}
                  disabled={refreshing || loadingMailbox}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-500' : ''}`} />
                  <span>Check Inbox</span>
                </button>

                <button
                  onClick={onOpenCustom}
                  disabled={loadingMailbox}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Custom Alias & Domain</span>
                </button>

                <button
                  onClick={onRandomize}
                  disabled={loadingMailbox}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-300 border border-rose-200/60 dark:border-rose-500/20 transition-colors disabled:opacity-50"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Burn & Rotate</span>
                </button>
              </div>

              <button
                onClick={onSimulateEmail}
                disabled={simulating || !mailbox?.address}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 transition-colors disabled:opacity-50"
                title="Inject a sample verification email to test OTP extraction"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{simulating ? 'Sending...' : 'Test OTP Mail'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
