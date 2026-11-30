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
  Shield,
  Zap,
} from 'lucide-react';

export default function EmailHeroCard({
  mailbox,
  loadingMailbox,
  refreshing,
  countdown,
  autoRefresh,
  unreadCount,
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
      ? 'Primary Cloud MX'
      : mailbox?.provider === 'guerrilla'
      ? 'Backup Global Pool'
      : 'Local Instant Sandbox';

  return (
    <section id="top" className="relative pt-8 pb-6 sm:pt-12 sm:pb-8 overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute inset-x-0 -top-24 -z-10 flex justify-center">
        <div className="h-72 w-[48rem] rounded-full bg-gradient-to-r from-indigo-500/20 via-cyan-400/15 to-violet-500/20 blur-3xl dark:from-indigo-500/15 dark:via-cyan-500/10 dark:to-purple-500/15" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Hero Copy */}
        <div className="text-center max-w-3xl mx-auto mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/25 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Auto-Extracts OTP Codes & Verification Links Instantly</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Instant Disposable Email.{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 dark:from-indigo-400 dark:via-sky-400 dark:to-cyan-300 bg-clip-text text-transparent">
              Verify Without Spam.
            </span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Protect your primary inbox from trackers, leaks, and marketing spam. Receive real emails, extract 1-click OTPs, and burn your address anytime.
          </p>
        </div>

        {/* Main Active Email Console */}
        <div className="rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl shadow-soft dark:shadow-glow p-4 sm:p-6 lg:p-7">
          {/* Status Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 px-2.5 py-1 rounded-lg">
                <Shield className="w-3.5 h-3.5" />
                Active Temporary Address
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                <Zap className="w-3 h-3 text-amber-500" />
                {providerBadge}
              </span>
            </div>

            {/* Live Poll Indicator */}
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <button
                onClick={onToggleAutoRefresh}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium"
                title={autoRefresh ? 'Pause auto-refresh' : 'Resume auto-refresh'}
              >
                {autoRefresh ? (
                  <>
                    <Pause className="w-3 h-3 text-indigo-500" />
                    <span>Sync in {countdown}s</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 text-slate-400" />
                    <span>Paused</span>
                  </>
                )}
              </button>

              {unreadCount > 0 && (
                <span className="px-2 py-1 rounded-lg bg-indigo-600 text-white font-bold">
                  {unreadCount} New
                </span>
              )}
            </div>
          </div>

          {/* Email Display + Primary Copy */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 flex items-center rounded-xl sm:rounded-2xl border-2 border-indigo-500/25 dark:border-indigo-400/25 bg-slate-50 dark:bg-slate-950/70 px-4 py-3.5 focus-within:border-indigo-500 transition-colors min-w-0">
              {loadingMailbox ? (
                <div className="flex items-center gap-2 text-slate-400 text-sm sm:text-base font-mono">
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                  <span>Provisioning encrypted mailbox...</span>
                </div>
              ) : (
                <input
                  type="text"
                  readOnly
                  value={mailbox?.address || ''}
                  onClick={(e) => e.target.select()}
                  aria-label="Your temporary email address"
                  className="w-full bg-transparent font-mono text-sm sm:text-lg font-semibold text-slate-900 dark:text-white outline-none select-all truncate"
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
                    <span>Copy Address</span>
                  </>
                )}
              </button>

              <button
                onClick={onOpenQr}
                disabled={!mailbox?.address}
                className="p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                title="Show QR Code for Mobile"
                aria-label="Show QR Code"
              >
                <QrCode className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Control Bar */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onManualRefresh}
                disabled={refreshing || loadingMailbox}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-500' : ''}`} />
                <span>Refresh</span>
              </button>

              <button
                onClick={onOpenCustom}
                disabled={loadingMailbox}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
                <span>Custom Alias / Domain</span>
              </button>

              <button
                onClick={onRandomize}
                disabled={loadingMailbox}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-300 border border-rose-200/60 dark:border-rose-500/20 transition-colors disabled:opacity-50"
                title="Destroy current session and generate a fresh address"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Burn & New</span>
              </button>
            </div>

            <button
              onClick={onSimulateEmail}
              disabled={simulating || !mailbox?.address}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-cyan-500/30 bg-cyan-50/70 dark:bg-cyan-500/10 hover:bg-cyan-100 dark:hover:bg-cyan-500/20 text-xs sm:text-sm font-semibold text-cyan-700 dark:text-cyan-300 transition-colors disabled:opacity-50"
              title="Send a sample OTP verification email to test auto-extraction"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{simulating ? 'Sending...' : 'Test OTP Mail'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
