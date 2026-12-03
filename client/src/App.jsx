import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import EmailHeroCard from './components/EmailHeroCard';
import InboxWorkspace from './components/InboxWorkspace';
import { LandingContent, SiteFooter } from './components/LandingSections';
import InfoPageView, { PAGE_META, normalizeAppPath } from './components/InfoPages';
import { BlogIndexPage, BlogArticlePage, getBlogPost } from './components/BlogPages';
import ToastContainer from './components/Toast';
import {
  CustomAliasModal,
  QrModal,
  HistoryModal,
  ApiModal,
  LegalModal,
} from './components/Modals';
import {
  fetchDomains,
  createMailbox,
  fetchMessages,
  fetchMessageDetail,
  deleteMessage,
  simulateVerificationEmail,
  fetchMessageSource,
} from './utils/api';
import { playNotificationChime } from './utils/sound';

const POLL_INTERVAL_SEC = 6;
const LS_ACTIVE_KEY = 'vtm_active_mailbox_v1';
const LS_VAULT_KEY = 'vtm_mailbox_vault_v1';
const LS_THEME_KEY = 'vtm_theme';
const LS_SOUND_KEY = 'vtm_sound';

function isLikelyCrawler() {
  if (typeof navigator === 'undefined') return false;
  const ua = (navigator.userAgent || '').toLowerCase();
  return /bot|crawl|spider|slurp|mediapartners|adsbot|inspectiontool|lighthouse|pagespeed|uptime|pingdom|preview|facebookexternalhit|whatsapp|telegrambot|slackbot|discordbot|twitterbot|linkedinbot|applebot|petalbot|bytespider|ahrefs|semrush|mj12|yandex|baidu|duckduck/.test(
    ua
  );
}

export default function App() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem(LS_SOUND_KEY) !== 'false';
    } catch {
      return true;
    }
  });

  const [domains, setDomains] = useState([]);
  const [mailbox, setMailbox] = useState(null);
  const [vault, setVault] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(LS_VAULT_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [currentPath, setCurrentPath] = useState(() => {
    const p = typeof window !== 'undefined' ? window.location.pathname : '/';
    return normalizeAppPath(p);
  });
  const isInboxRoute = currentPath === '/';
  const [loadingMailbox, setLoadingMailbox] = useState(() => {
    const p = typeof window !== 'undefined' ? window.location.pathname : '/';
    return normalizeAppPath(p) === '/';
  });

  const [messages, setMessages] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [blockImages, setBlockImages] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [countdown, setCountdown] = useState(POLL_INTERVAL_SEC);

  const [toasts, setToasts] = useState([]);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [legalModalState, setLegalModalState] = useState({ open: false, tab: 'privacy' });

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizeAppPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((toPath) => {
    const target = normalizeAppPath(toPath);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const knownIdsRef = useRef(new Set());
  const firstSyncRef = useRef(true);
  const rotatingExpiredRef = useRef(false);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const copyToClipboard = useCallback(
    async (text, label = 'Address copied to clipboard') => {
      if (!text) return;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        addToast(label, 'success');
      } catch {
        addToast('Copy failed — please select and copy manually.', 'error');
      }
    },
    [addToast]
  );

  // Persist theme
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem(LS_THEME_KEY, next);
    } catch {}
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem(LS_SOUND_KEY, String(next));
    } catch {}
    addToast(next ? 'Sound alerts enabled' : 'Sound alerts muted', 'info');
  };

  const saveMailboxToStateAndVault = useCallback((mb) => {
    setMailbox(mb);
    setMessages([]);
    setSelectedId(null);
    setSelectedMessage(null);
    knownIdsRef.current = new Set();
    firstSyncRef.current = true;
    rotatingExpiredRef.current = false;
    try {
      sessionStorage.setItem(LS_ACTIVE_KEY, JSON.stringify(mb));
      setVault((prev) => {
        const filtered = prev.filter((item) => item.address !== mb.address);
        const updated = [mb, ...filtered].slice(0, 10);
        sessionStorage.setItem(LS_VAULT_KEY, JSON.stringify(updated));
        return updated;
      });
    } catch {}
  }, []);

  const provisionNewMailbox = useCallback(
    async (opts = {}, silentToast = false) => {
      setLoadingMailbox(true);
      try {
        const res = await createMailbox(opts);
        saveMailboxToStateAndVault(res.mailbox);
        setCountdown(POLL_INTERVAL_SEC);
        if (!silentToast) {
          addToast(`New inbox ready: ${res.mailbox.address}`, 'success');
        }
      } catch (err) {
        addToast(err.message || 'Could not create mailbox.', 'error');
        throw err;
      } finally {
        setLoadingMailbox(false);
      }
    },
    [addToast, saveMailboxToStateAndVault]
  );

  // Initial load: only restore/provision temp inbox on main '/' route for real users (not bots or /blog/info pages)
  useEffect(() => {
    if (!isInboxRoute) {
      setLoadingMailbox(false);
      return undefined;
    }
    if (mailbox?.address) {
      setLoadingMailbox(false);
      return undefined;
    }

    let mounted = true;
    setLoadingMailbox(true);
    try {
      localStorage.removeItem(LS_ACTIVE_KEY);
      localStorage.removeItem(LS_VAULT_KEY);
    } catch {}

    (async () => {
      let activeDomains = [];
      try {
        const dRes = await fetchDomains();
        if (mounted && Array.isArray(dRes.domains)) {
          activeDomains = dRes.domains;
          setDomains(dRes.domains);
        }
      } catch {}

      try {
        const savedRaw = sessionStorage.getItem(LS_ACTIVE_KEY);
        if (savedRaw) {
          const parsed = JSON.parse(savedRaw);
          const savedDomain = parsed?.address?.split('@')[1]?.toLowerCase();
          const domainStillAllowed =
            activeDomains.length === 0 || activeDomains.some((d) => d.domain === savedDomain);
          if (parsed?.address && parsed?.provider && domainStillAllowed) {
            if (mounted) {
              setMailbox(parsed);
              setLoadingMailbox(false);
            }
            return;
          }
        }
      } catch {}

      if (mounted) {
        if (isLikelyCrawler()) {
          setLoadingMailbox(false);
          return;
        }
        await provisionNewMailbox({}, true).catch(() => {});
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isInboxRoute, mailbox?.address, provisionNewMailbox]);

  // Sync inbox messages
  const syncInbox = useCallback(
    async (isManual = false) => {
      if (!mailbox?.address) return;
      if (isManual) setRefreshing(true);
      if (firstSyncRef.current) setLoadingList(true);

      try {
        const res = await fetchMessages(mailbox);
        if (res.expired) {
          if (!rotatingExpiredRef.current) {
            rotatingExpiredRef.current = true;
            try {
              sessionStorage.removeItem(LS_ACTIVE_KEY);
              setVault((prev) => {
                const updated = prev.filter((item) => item.address !== mailbox.address);
                sessionStorage.setItem(LS_VAULT_KEY, JSON.stringify(updated));
                return updated;
              });
            } catch {}
            addToast('Temporary address expired — generating a fresh inbox...', 'info');
            await provisionNewMailbox({}, true).catch(() => {});
          }
          return;
        }

        if (res.refreshedToken) {
          const updated = { ...mailbox, token: res.refreshedToken };
          setMailbox(updated);
          try {
            sessionStorage.setItem(LS_ACTIVE_KEY, JSON.stringify(updated));
          } catch {}
        }

        const incoming = res.messages || [];
        if (!firstSyncRef.current) {
          const newlyArrived = incoming.filter((m) => !knownIdsRef.current.has(m.id));
          if (newlyArrived.length > 0) {
            if (soundEnabled) playNotificationChime();
            const firstNew = newlyArrived[0];
            const otpText = firstNew.otps?.[0] ? ` (OTP: ${firstNew.otps[0]})` : '';
            addToast(`New email from ${firstNew.from?.name || firstNew.from?.address}${otpText}`, 'info');
          }
        }

        knownIdsRef.current = new Set(incoming.map((m) => m.id));
        firstSyncRef.current = false;
        setMessages(incoming);
      } catch (err) {
        if (isManual) {
          addToast(err.message || 'Failed to refresh inbox.', 'error');
        }
      } finally {
        setLoadingList(false);
        setRefreshing(false);
        setCountdown(POLL_INTERVAL_SEC);
      }
    },
    [mailbox, soundEnabled, addToast, provisionNewMailbox]
  );

  // Trigger initial sync whenever mailbox changes on inbox route
  useEffect(() => {
    if (mailbox?.address && isInboxRoute) {
      syncInbox(false);
    }
  }, [mailbox?.address, isInboxRoute]);

  // Auto-refresh timer (pauses automatically when tab is hidden or away from inbox to save Worker/D1 reads)
  useEffect(() => {
    if (!autoRefresh || !mailbox?.address || !isInboxRoute || isLikelyCrawler()) return;
    const onVisChange = () => {
      if (!document.hidden) {
        syncInbox(false);
        setCountdown(POLL_INTERVAL_SEC);
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    const timer = setInterval(() => {
      if (document.hidden) return;
      setCountdown((prev) => {
        if (prev <= 1) {
          syncInbox(false);
          return POLL_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [autoRefresh, mailbox?.address, syncInbox]);

  // Update browser tab title dynamically for active page, blog, or unread count
  const unreadCount = messages.filter((m) => !m.seen).length;
  useEffect(() => {
    if (currentPath === '/blog') {
      document.title = 'Blog & Guides — Verify TempMail';
      return;
    }
    if (currentPath.startsWith('/blog/')) {
      const post = getBlogPost(currentPath.replace('/blog/', ''));
      document.title = post ? `${post.title} — Verify TempMail` : 'Blog — Verify TempMail';
      return;
    }
    const pageMeta = PAGE_META[currentPath];
    if (pageMeta) {
      document.title = `${pageMeta.title} — Verify TempMail`;
      return;
    }
    document.title =
      unreadCount > 0
        ? `(${unreadCount}) Verify TempMail — Instant Disposable Inbox`
        : 'Verify TempMail — Instant Disposable Email & OTP Verification Inbox';
  }, [unreadCount, currentPath]);

  // Track SPA route navigation in Google Analytics 4
  const lastGaPathRef = useRef(
    typeof window !== 'undefined' ? normalizeAppPath(window.location.pathname) : '/'
  );
  useEffect(() => {
    if (lastGaPathRef.current === currentPath) return;
    lastGaPathRef.current = currentPath;
    if (typeof window.gtag === 'function') {
      window.gtag('config', 'G-50SMZGN75N', {
        page_path: currentPath,
        page_title: document.title,
      });
    }
  }, [currentPath]);

  // Select and fetch message detail
  const handleSelectMessage = useCallback(
    async (id, overrideBlockImages = blockImages) => {
      if (!mailbox || !id) return;
      setSelectedId(id);
      setLoadingDetail(true);
      try {
        const res = await fetchMessageDetail(mailbox, id, overrideBlockImages);
        setSelectedMessage(res.message);
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, seen: true } : m)));
      } catch (err) {
        addToast(err.message || 'Unable to open email.', 'error');
      } finally {
        setLoadingDetail(false);
      }
    },
    [mailbox, blockImages, addToast]
  );

  const handleToggleBlockImages = () => {
    const next = !blockImages;
    setBlockImages(next);
    if (selectedId) {
      handleSelectMessage(selectedId, next);
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!mailbox || !id) return;
    try {
      await deleteMessage(mailbox, id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedId === id) {
        setSelectedId(null);
        setSelectedMessage(null);
      }
      addToast('Message deleted.', 'info');
    } catch (err) {
      addToast(err.message || 'Delete failed.', 'error');
    }
  };

  const handleSimulateEmail = async () => {
    if (!mailbox?.address) return;
    setSimulating(true);
    try {
      await simulateVerificationEmail(mailbox.address);
      await syncInbox(false);
      if (soundEnabled) playNotificationChime();
    } catch (err) {
      addToast(err.message || 'Simulation failed.', 'error');
    } finally {
      setSimulating(false);
    }
  };

  const handleExportSource = async (id, triggerDownload = true) => {
    if (!mailbox || !id) return '';
    try {
      const res = await fetchMessageSource(mailbox, id);
      const raw = res.rawSource || '';
      if (triggerDownload && raw) {
        const blob = new Blob([raw], { type: 'message/rfc822' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `verify-tempmail-${id}.eml`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        addToast('Downloaded .eml source', 'success');
      }
      return raw;
    } catch (err) {
      if (triggerDownload) addToast(err.message || 'Raw source unavailable.', 'error');
      return '';
    }
  };

  const handleRemoveFromVault = (address) => {
    setVault((prev) => {
      const updated = prev.filter((item) => item.address !== address);
      try {
        sessionStorage.setItem(LS_VAULT_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleClearVault = () => {
    const keepCurrent = mailbox ? [mailbox] : [];
    setVault(keepCurrent);
    try {
      sessionStorage.setItem(LS_VAULT_KEY, JSON.stringify(keepCurrent));
    } catch {}
    addToast('Cleared older mailboxes from vault.', 'info');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 bg-grid-pattern">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        historyCount={vault.length}
        onOpenHistory={() => setHistoryModalOpen(true)}
        onOpenApi={() => setApiModalOpen(true)}
        currentPath={currentPath}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {currentPath === '/blog' ? (
          <BlogIndexPage onNavigate={navigate} />
        ) : currentPath.startsWith('/blog/') ? (
          <BlogArticlePage slug={currentPath.replace('/blog/', '')} onNavigate={navigate} />
        ) : PAGE_META[currentPath] ? (
          <InfoPageView path={currentPath} onNavigate={navigate} domains={domains} />
        ) : (
          <>
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
              <div className="flex items-start justify-center gap-6">
                {/* Left Reserved Ad Rail Spacer (hidden until ads are enabled) */}
                <aside
                  id="ad-left-rail"
                  aria-hidden="true"
                  className="hidden xl:block w-[160px] 2xl:w-[180px] shrink-0"
                />

                {/* Center TempMail Console & Inbox */}
                <div className="flex-1 min-w-0 max-w-5xl space-y-5">
                  <EmailHeroCard
                    mailbox={mailbox}
                    loadingMailbox={loadingMailbox}
                    refreshing={refreshing}
                    countdown={countdown}
                    autoRefresh={autoRefresh}
                    unreadCount={unreadCount}
                    totalCount={messages.length}
                    onCopyAddress={(addr) => copyToClipboard(addr, 'Temporary email copied!')}
                    onRandomize={() => provisionNewMailbox({})}
                    onOpenCustom={() => setCustomModalOpen(true)}
                    onOpenQr={() => setQrModalOpen(true)}
                    onManualRefresh={() => syncInbox(true)}
                    onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
                    onSimulateEmail={handleSimulateEmail}
                    simulating={simulating}
                  />

                  <InboxWorkspace
                    mailbox={mailbox}
                    messages={messages}
                    selectedId={selectedId}
                    selectedMessage={selectedMessage}
                    loadingList={loadingList}
                    loadingDetail={loadingDetail}
                    blockImages={blockImages}
                    onToggleBlockImages={handleToggleBlockImages}
                    onSelectMessage={(id) => handleSelectMessage(id)}
                    onBackToList={() => {
                      setSelectedId(null);
                      setSelectedMessage(null);
                    }}
                    onDeleteMessage={handleDeleteMessage}
                    onCopyText={copyToClipboard}
                    onExportSource={handleExportSource}
                    onSimulateEmail={handleSimulateEmail}
                    onManualRefresh={() => syncInbox(true)}
                  />
                </div>

                {/* Right Reserved Ad Rail Spacer (hidden until ads are enabled) */}
                <aside
                  id="ad-right-rail"
                  aria-hidden="true"
                  className="hidden xl:block w-[160px] 2xl:w-[180px] shrink-0"
                />
              </div>
            </div>

            <LandingContent onNavigate={navigate} />
          </>
        )}
      </main>

      <SiteFooter onNavigate={navigate} />

      <CustomAliasModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        domains={domains}
        onCreateCustom={(opts) => provisionNewMailbox(opts)}
        loading={loadingMailbox}
      />

      <QrModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        address={mailbox?.address || ''}
        onCopy={(addr) => copyToClipboard(addr, 'Address copied!')}
      />

      <HistoryModal
        open={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        history={vault}
        activeAddress={mailbox?.address}
        onSwitch={(item) => {
          saveMailboxToStateAndVault(item);
          addToast(`Switched to ${item.address}`, 'info');
        }}
        onRemove={handleRemoveFromVault}
        onClear={handleClearVault}
      />

      <ApiModal open={apiModalOpen} onClose={() => setApiModalOpen(false)} />

      <LegalModal
        open={legalModalState.open}
        initialTab={legalModalState.tab}
        onClose={() => setLegalModalState((s) => ({ ...s, open: false }))}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
