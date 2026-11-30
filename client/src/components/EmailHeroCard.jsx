import React, { useState } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  SlidersHorizontal,
  QrCode,
  Trash2,
} from 'lucide-react';

export default function EmailHeroCard({
  mailbox,
  loadingMailbox,
  refreshing,
  countdown,
  autoRefresh,
  onCopyAddress,
  onRandomize,
  onOpenCustom,
  onOpenQr,
  onManualRefresh,
  onToggleAutoRefresh,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!mailbox?.address) return;
    onCopyAddress(mailbox.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const progressPct = autoRefresh ? Math.max(8, ((6 - countdown) / 6) * 100) : 0;

  return (
    <section id="top" className="relative">
      <div className="w-full">
        <div className="relative rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft overflow-hidden">
          {/* Subtle Auto-Refresh Progress Line */}
          <div className="h-0.5 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-700"
              style={{ width: `${autoRefresh ? progressPct : 0}%` }}
            />
          </div>

          <div className="p-4 sm:p-6">
            {/* Minimal Header Line */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                Your Temporary Email Address
              </span>
              <button
                type="button"
                onClick={onToggleAutoRefresh}
                className="text-xs font-medium text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                title={autoRefresh ? 'Pause auto-refresh' : 'Resume auto-refresh'}
              >
                {autoRefresh ? `Auto-refresh (${countdown}s)` : 'Auto-refresh paused'}
              </button>
            </div>

            {/* Single Clean Email Bar + Primary Actions */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
              <div className="flex-1 flex items-center rounded-xl border border-slate-300/90 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-3 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-3 shrink-0" />
                {loadingMailbox ? (
                  <div className="flex items-center gap-2 text-slate-400 text-sm font-mono">
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                    <span>Creating email...</span>
                  </div>
                ) : (
                  <input
                    type="text"
                    readOnly
                    value={mailbox?.address || ''}
                    onClick={(e) => e.target.select()}
                    aria-label="Your temporary email address"
                    className="w-full bg-transparent font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white outline-none select-all truncate"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={loadingMailbox || !mailbox?.address}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  type="button"
                  onClick={onManualRefresh}
                  disabled={refreshing || loadingMailbox}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-colors disabled:opacity-50"
                  title="Refresh inbox"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-indigo-500' : ''}`} />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenCustom}
                  disabled={loadingMailbox}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-colors disabled:opacity-50"
                  title="Custom username & domain"
                >
                  <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                  <span>Change</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onRandomize}
                    disabled={loadingMailbox}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/30 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-colors disabled:opacity-50"
                    title="Delete & generate new address"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>New</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenQr}
                    disabled={!mailbox?.address}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                    title="Show QR Code"
                    aria-label="Show QR Code"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
