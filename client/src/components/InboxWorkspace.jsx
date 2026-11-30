import React, { useState, useMemo } from 'react';
import DOMPurify from 'dompurify';
import {
  Inbox,
  Search,
  Trash2,
  KeyRound,
  ExternalLink,
  Copy,
  Check,
  ArrowLeft,
  Paperclip,
  Download,
  FileCode2,
  Eye,
  EyeOff,
  MailOpen,
  ShieldAlert,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { formatRelativeTime, formatFullDate, formatBytes, getSenderAvatar } from '../utils/time';
import { downloadAttachment } from '../utils/api';

export default function InboxWorkspace({
  mailbox,
  messages,
  selectedId,
  selectedMessage,
  loadingList,
  loadingDetail,
  blockImages,
  onToggleBlockImages,
  onSelectMessage,
  onBackToList,
  onDeleteMessage,
  onCopyText,
  onExportSource,
  onSimulateEmail,
  onManualRefresh,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'unread'
  const [viewMode, setViewMode] = useState('html'); // 'html' | 'text' | 'raw'
  const [rawSource, setRawSource] = useState('');
  const [loadingRaw, setLoadingRaw] = useState(false);
  const [copiedOtp, setCopiedOtp] = useState('');
  const [iframeHeight, setIframeHeight] = useState(440);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (filterMode === 'unread' && m.seen) return false;
      if (!q) return true;
      const sender = `${m.from?.name || ''} ${m.from?.address || ''}`.toLowerCase();
      const subj = (m.subject || '').toLowerCase();
      const intro = (m.intro || '').toLowerCase();
      const otps = (m.otps || []).join(' ').toLowerCase();
      return sender.includes(q) || subj.includes(q) || intro.includes(q) || otps.includes(q);
    });
  }, [messages, searchQuery, filterMode]);

  const sanitizedHtmlDoc = useMemo(() => {
    if (!selectedMessage) return '';
    const htmlContent = selectedMessage.sanitizedHtml || selectedMessage.html || '';
    const clean = DOMPurify.sanitize(htmlContent, {
      FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
      FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
    });
    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  body {
    margin: 0;
    padding: 20px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: #0f172a;
    background: #ffffff;
    word-break: break-word;
  }
  img { max-width: 100%; height: auto; }
  a { color: #4f46e5; }
  pre, code { white-space: pre-wrap; word-break: break-word; }
  table { max-width: 100% !important; }
</style>
</head>
<body>${clean || '<p style="color:#64748b;">No HTML content in this message.</p>'}</body>
</html>`;
  }, [selectedMessage]);

  const handleCopyOtp = (otp) => {
    onCopyText(otp, `Copied OTP: ${otp}`);
    setCopiedOtp(otp);
    setTimeout(() => setCopiedOtp(''), 1800);
  };

  const handleSwitchView = async (mode) => {
    setViewMode(mode);
    if (mode === 'raw' && selectedMessage && !rawSource) {
      setLoadingRaw(true);
      try {
        const src = await onExportSource(selectedMessage.id, false);
        setRawSource(src || 'Raw source unavailable for this provider.');
      } finally {
        setLoadingRaw(false);
      }
    }
  };

  React.useEffect(() => {
    setRawSource('');
    setViewMode('html');
    setIframeHeight(420);
  }, [selectedId]);

  const showMobileDetail = Boolean(selectedId);
  const unreadCount = messages.filter((m) => !m.seen).length;

  return (
    <section id="inbox-section" className="pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft overflow-hidden">
          {/* Pro Client Toolbar */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Inbox className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
                  Live Inbox
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {messages.length} total • {unreadCount} unread
                </p>
              </div>

              <div className="hidden sm:flex items-center gap-1 ml-2 bg-slate-200/70 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    filterMode === 'all'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterMode('unread')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    filterMode === 'unread'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Unread
                </button>
              </div>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sender, subject, or OTP..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Split-Pane Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
            {/* Left Pane: Message List */}
            <div
              className={`lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800 flex flex-col ${
                showMobileDetail ? 'hidden lg:flex' : 'flex'
              }`}
            >
              {loadingList && messages.length === 0 ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="animate-pulse flex gap-3 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60">
                      <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 min-h-[440px]">
                  <div className="relative mb-5">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <MailOpen className="w-8 h-8" />
                    </div>
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500" />
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {searchQuery || filterMode === 'unread' ? 'No matching emails' : 'Ready for incoming mail'}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                    {searchQuery || filterMode === 'unread'
                      ? 'Try clearing your filter or search query.'
                      : 'Paste your disposable email into any signup form. Incoming messages and OTP codes appear here automatically.'}
                  </p>
                  {!searchQuery && filterMode === 'all' && (
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      <button
                        onClick={onSimulateEmail}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Send Test OTP Mail
                      </button>
                      <button
                        onClick={onManualRefresh}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Refresh Now
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80 overflow-y-auto max-h-[660px]">
                  {filteredMessages.map((msg) => {
                    const active = msg.id === selectedId;
                    const { initials, palette } = getSenderAvatar(msg.from);
                    const primaryOtp = msg.otps?.[0];

                    return (
                      <div
                        key={msg.id}
                        onClick={() => onSelectMessage(msg.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') onSelectMessage(msg.id);
                        }}
                        className={`group p-4 cursor-pointer transition-colors ${
                          active
                            ? 'bg-indigo-50/80 dark:bg-indigo-500/10 border-l-4 border-l-indigo-600'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-4 border-l-transparent'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0 ${palette}`}
                          >
                            {initials}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {!msg.seen && (
                                  <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" title="Unread" />
                                )}
                                <span
                                  className={`text-xs sm:text-sm truncate ${
                                    !msg.seen
                                      ? 'font-bold text-slate-900 dark:text-white'
                                      : 'font-semibold text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {msg.from?.name || msg.from?.address || 'Unknown Sender'}
                                </span>
                              </div>
                              <span className="text-[11px] font-medium text-slate-400 shrink-0">
                                {formatRelativeTime(msg.createdAt)}
                              </span>
                            </div>

                            <div className="mt-0.5 flex items-center gap-1.5">
                              <p
                                className={`text-xs sm:text-sm truncate ${
                                  !msg.seen
                                    ? 'font-semibold text-slate-800 dark:text-slate-100'
                                    : 'text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {msg.subject}
                              </p>
                              {msg.hasAttachments && (
                                <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              )}
                            </div>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {msg.intro || 'Click to view message'}
                            </p>

                            {primaryOtp && (
                              <div className="mt-2 flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyOtp(primaryOtp);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-mono font-bold transition-colors"
                                >
                                  <KeyRound className="w-3 h-3" />
                                  <span>OTP: {primaryOtp}</span>
                                  {copiedOtp === primaryOtp ? (
                                    <Check className="w-3 h-3" />
                                  ) : (
                                    <Copy className="w-3 h-3 opacity-70" />
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Pane: Email Reader */}
            <div
              className={`lg:col-span-7 flex flex-col bg-white dark:bg-slate-900 ${
                showMobileDetail ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {!selectedId ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-10 min-h-[440px] text-slate-400 dark:text-slate-500">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center mb-3">
                    <MailOpen className="w-7 h-7" />
                  </div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    Select an email to inspect
                  </p>
                  <p className="text-xs mt-1 max-w-xs">
                    HTML content is sanitized and isolated inside a secure sandbox frame.
                  </p>
                </div>
              ) : loadingDetail ? (
                <div className="flex-1 flex flex-col items-center justify-center p-10 min-h-[440px] gap-3">
                  <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                    Loading & sanitizing message...
                  </p>
                </div>
              ) : selectedMessage ? (
                <div className="flex flex-col h-full">
                  {/* Reader Toolbar */}
                  <div className="px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      onClick={onBackToList}
                      className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Inbox
                    </button>

                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                      {['html', 'text', 'raw'].map((mode) => (
                        <button
                          key={mode}
                          onClick={() => handleSwitchView(mode)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold uppercase transition-colors ${
                            viewMode === mode
                              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={onToggleBlockImages}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                          blockImages
                            ? 'border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                        title="Block external tracking pixels & images"
                      >
                        {blockImages ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">
                          {blockImages ? 'Trackers Blocked' : 'Images On'}
                        </span>
                      </button>

                      <button
                        onClick={() => onExportSource(selectedMessage.id, true)}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Download .eml source"
                        aria-label="Download .eml"
                      >
                        <FileCode2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onDeleteMessage(selectedMessage.id)}
                        className="p-2 rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors"
                        title="Delete email"
                        aria-label="Delete email"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Email Meta Header */}
                  <div className="px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {selectedMessage.subject}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {selectedMessage.from?.name || selectedMessage.from?.address}
                        </span>
                        {selectedMessage.from?.name && (
                          <span className="font-mono text-slate-400">
                            &lt;{selectedMessage.from?.address}&gt;
                          </span>
                        )}
                      </div>
                      <span>{formatFullDate(selectedMessage.createdAt)}</span>
                    </div>

                    {(selectedMessage.otps?.length > 0 || selectedMessage.verificationLinks?.length > 0) && (
                      <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/25 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {selectedMessage.otps?.map((otp) => (
                            <button
                              key={otp}
                              onClick={() => handleCopyOtp(otp)}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-sm font-bold shadow-sm transition-colors"
                            >
                              <KeyRound className="w-4 h-4" />
                              <span>Copy OTP: {otp}</span>
                              {copiedOtp === otp ? <Check className="w-4 h-4" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          ))}
                        </div>

                        {selectedMessage.verificationLinks?.slice(0, 1).map((link) => (
                          <a
                            key={link}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
                          >
                            <span>Open Verification Link</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
                    {viewMode === 'html' && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white">
                        {blockImages && (
                          <div className="px-3 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200/70 dark:border-amber-900/60 flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
                            <span className="flex items-center gap-1.5">
                              <ShieldAlert className="w-3.5 h-3.5" />
                              External images & tracking pixels are blocked.
                            </span>
                            <button
                              onClick={onToggleBlockImages}
                              className="font-semibold underline hover:no-underline"
                            >
                              Load images
                            </button>
                          </div>
                        )}
                        <iframe
                          title="Email Content"
                          srcDoc={sanitizedHtmlDoc}
                          sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                          style={{ height: `${iframeHeight}px` }}
                          onLoad={(e) => {
                            try {
                              const doc = e.target.contentDocument;
                              if (doc?.body) {
                                const h = Math.min(Math.max(doc.body.scrollHeight + 24, 340), 900);
                                setIframeHeight(h);
                              }
                            } catch {}
                          }}
                          className="w-full border-0 bg-white"
                        />
                      </div>
                    )}

                    {viewMode === 'text' && (
                      <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                        {selectedMessage.text || 'No plain-text version provided.'}
                      </pre>
                    )}

                    {viewMode === 'raw' && (
                      <pre className="whitespace-pre-wrap font-mono text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto max-h-[480px]">
                        {loadingRaw ? 'Loading raw RFC-2822 headers & source...' : rawSource}
                      </pre>
                    )}

                    {selectedMessage.attachments?.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-1.5">
                          <Paperclip className="w-3.5 h-3.5" />
                          Attachments ({selectedMessage.attachments.length})
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {selectedMessage.attachments.map((att) => (
                            <div
                              key={att.id}
                              className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                  {att.filename}
                                </p>
                                <p className="text-[11px] text-slate-400">{formatBytes(att.size)}</p>
                              </div>
                              <button
                                onClick={() => downloadAttachment(mailbox, att)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Save
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
