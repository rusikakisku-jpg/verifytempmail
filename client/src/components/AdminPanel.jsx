import React, { useState, useEffect, useCallback } from 'react';
import DOMPurify from 'dompurify';
import {
  ShieldCheck,
  Lock,
  LogOut,
  Globe,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Mail,
  Send,
  KeyRound,
  Copy,
  Check,
  Server,
  Settings,
  ArrowLeft,
  Sun,
  Moon,
  SearchCheck,
  Inbox,
  BarChart3,
  MapPin,
  Search,
  Menu,
  X,
  ExternalLink,
  FileText,
  Pencil,
  Eye,
  Sparkles,
} from 'lucide-react';
import { formatRelativeTime, formatFullDate } from '../utils/time';
import TinyMceEditor from './TinyMceEditor';

const regionDisplayNames =
  typeof Intl !== 'undefined' && Intl.DisplayNames
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

function getCountryFlag(code = '') {
  const c = String(code || '').toUpperCase().trim();
  if (!/^[A-Z]{2}$/.test(c) || c === 'XX') return '🌐';
  return String.fromCodePoint(...[...c].map((ch) => 127397 + ch.charCodeAt(0)));
}

function getCountryLabel(code = '') {
  const c = String(code || '').toUpperCase().trim();
  if (!c || c === 'XX') return 'Unknown / Local';
  try {
    return regionDisplayNames?.of(c) || c;
  } catch {
    return c;
  }
}

async function adminFetch(url, options = {}) {
  const token = sessionStorage.getItem('vtm_admin_token') || '';
  const res = await fetch(url, {
    credentials: 'include',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export default function AdminPanel({ theme, onToggleTheme }) {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('domains'); // 'domains' | 'mailboxes' | 'analytics' | 'settings'
  const [geoSearch, setGeoSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [bannerMsg, setBannerMsg] = useState(null);

  // Domain manager state
  const [newDomain, setNewDomain] = useState('');
  const [newLabel, setNewLabel] = useState('Custom Mail Domain (MX)');
  const [newDefault, setNewDefault] = useState(true);
  const [addingDomain, setAddingDomain] = useState(false);
  const [dnsResults, setDnsResults] = useState({});
  const [checkingDnsId, setCheckingDnsId] = useState('');

  // Main domain & settings state
  const [mainDomainInput, setMainDomainInput] = useState('');
  const [ttlInput, setTtlInput] = useState(60);
  const [savingSettings, setSavingSettings] = useState(false);

  // Admin mailbox generator & receiver state
  const [genUsername, setGenUsername] = useState('');
  const [genDomain, setGenDomain] = useState('');
  const [generating, setGenerating] = useState(false);
  const [activeAdminAddress, setActiveAdminAddress] = useState('');
  const [adminMessages, setAdminMessages] = useState([]);
  const [selectedAdminMsg, setSelectedAdminMsg] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  // Password change state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  // Blog CMS state
  const emptyBlogForm = {
    title: '',
    slug: '',
    excerpt: '',
    contentHtml: '<h2>Introduction</h2><p>Start writing your article here...</p>',
    category: 'Guides',
    coverImage: '',
    author: 'Mangal',
    readTime: '',
    featured: false,
    status: 'published',
  };
  const [blogMode, setBlogMode] = useState('list'); // 'list' | 'edit'
  const [editingBlogId, setEditingBlogId] = useState('');
  const [blogForm, setBlogForm] = useState(emptyBlogForm);
  const [blogSlugDirty, setBlogSlugDirty] = useState(false);
  const [blogSearch, setBlogSearch] = useState('');
  const [blogStatusFilter, setBlogStatusFilter] = useState('all');
  const [savingBlog, setSavingBlog] = useState(false);

  const notify = useCallback((text, type = 'success') => {
    setBannerMsg({ text, type });
    setTimeout(() => setBannerMsg(null), 3500);
  }, []);

  const copyText = (text, key = text) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1600);
    notify(`Copied: ${text}`);
  };

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const data = await adminFetch('/api/admin/overview');
      setOverview(data);
      setMainDomainInput(data.settings?.mainDomain || '');
      setTtlInput(data.settings?.ttlMinutes || 60);
      if (!genDomain) {
        const firstCustom = data.customDomains?.find((d) => d.isActive)?.domain;
        const firstCloud = data.cloudPools?.mailtm?.[0] || data.cloudPools?.guerrilla?.[0];
        setGenDomain(firstCustom || firstCloud || '');
      }
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
        sessionStorage.removeItem('vtm_admin_token');
      } else {
        notify(err.message, 'error');
      }
    } finally {
      setLoadingOverview(false);
    }
  }, [genDomain, notify]);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminFetch('/api/admin/session');
        if (res.authenticated) {
          setAuthenticated(true);
          await loadOverview();
        }
      } catch {}
      setCheckingSession(false);
    })();
  }, []);

  // Poll selected admin mailbox messages every 5s when on mailboxes tab
  const loadAdminMailboxMessages = useCallback(async (addr) => {
    if (!addr) return;
    try {
      const res = await adminFetch(`/api/admin/mailbox/${encodeURIComponent(addr)}/messages`);
      setAdminMessages(res.messages || []);
    } catch {}
  }, []);

  useEffect(() => {
    if (!authenticated || tab !== 'mailboxes' || !activeAdminAddress) return;
    loadAdminMailboxMessages(activeAdminAddress);
    const id = setInterval(() => {
      loadAdminMailboxMessages(activeAdminAddress);
    }, 5000);
    return () => clearInterval(id);
  }, [authenticated, tab, activeAdminAddress, loadAdminMailboxMessages]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminFetch('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password: passwordInput }),
      });
      if (res.token) sessionStorage.setItem('vtm_admin_token', res.token);
      setAuthenticated(true);
      setPasswordInput('');
      await loadOverview();
    } catch (err) {
      setLoginError(err.message || 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await adminFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    sessionStorage.removeItem('vtm_admin_token');
    setAuthenticated(false);
    setOverview(null);
  };

  const handleAddDomain = async (e) => {
    e.preventDefault();
    if (!newDomain.trim()) return;
    setAddingDomain(true);
    try {
      await adminFetch('/api/admin/domains', {
        method: 'POST',
        body: JSON.stringify({
          domain: newDomain.trim(),
          label: newLabel.trim(),
          isDefault: newDefault,
        }),
      });
      setNewDomain('');
      notify('Temp mail domain added & synced to main site!');
      await loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setAddingDomain(false);
    }
  };

  const handleToggleDomain = async (d) => {
    try {
      await adminFetch(`/api/admin/domains/${d.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !d.isActive }),
      });
      notify(`${d.domain} ${!d.isActive ? 'activated' : 'paused'}`);
      await loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSetDefaultDomain = async (d) => {
    try {
      await adminFetch(`/api/admin/domains/${d.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isDefault: true, isActive: true }),
      });
      notify(`${d.domain} set as default domain on main site`);
      await loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDeleteDomain = async (d) => {
    try {
      await adminFetch(`/api/admin/domains/${d.id}`, { method: 'DELETE' });
      notify(`Deleted domain ${d.domain}`);
      await loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleVerifyDns = async (d) => {
    setCheckingDnsId(d.id);
    try {
      const res = await adminFetch(`/api/admin/domains/${d.id}/verify-dns`, {
        method: 'POST',
      });
      setDnsResults((prev) => ({ ...prev, [d.id]: res }));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCheckingDnsId('');
    }
  };

  const handleSaveSettings = async (patch) => {
    setSavingSettings(true);
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      notify('Settings saved & applied live!');
      await loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleGenerateMailbox = async (e) => {
    e.preventDefault();
    if (!genDomain) return;
    setGenerating(true);
    try {
      const allDomains = [
        ...(overview?.customDomains || []).map((d) => ({ domain: d.domain, provider: 'local' })),
        ...(overview?.cloudPools?.mailtm || []).map((domain) => ({ domain, provider: 'mailtm' })),
        ...(overview?.cloudPools?.guerrilla || []).map((domain) => ({ domain, provider: 'guerrilla' })),
      ];
      const match = allDomains.find((d) => d.domain === genDomain);

      const res = await adminFetch('/api/admin/mailbox/generate', {
        method: 'POST',
        body: JSON.stringify({
          username: genUsername.trim(),
          domain: genDomain,
          provider: match?.provider || 'local',
        }),
      });
      const addr = res.mailbox.address;
      setActiveAdminAddress(addr);
      setGenUsername('');
      setSelectedAdminMsg(null);
      notify(`Generated: ${addr}`);
      await loadOverview();
      await loadAdminMailboxMessages(addr);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectAdminMailbox = async (addr) => {
    setActiveAdminAddress(addr);
    setSelectedAdminMsg(null);
    await loadAdminMailboxMessages(addr);
  };

  const handleReadAdminMessage = async (msgId) => {
    if (!activeAdminAddress) return;
    try {
      const res = await adminFetch(
        `/api/admin/mailbox/${encodeURIComponent(activeAdminAddress)}/messages/${encodeURIComponent(msgId)}`
      );
      setSelectedAdminMsg(res.message);
      await loadAdminMailboxMessages(activeAdminAddress);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSimulateAdminEmail = async (addr = activeAdminAddress) => {
    if (!addr) return;
    try {
      await adminFetch(`/api/admin/mailbox/${encodeURIComponent(addr)}/simulate`, {
        method: 'POST',
      });
      notify(`Test OTP email delivered to ${addr}`);
      await loadAdminMailboxMessages(addr);
      await loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDeleteAdminMsg = async (msgId) => {
    if (!activeAdminAddress) return;
    try {
      await adminFetch(
        `/api/admin/mailbox/${encodeURIComponent(activeAdminAddress)}/messages/${encodeURIComponent(msgId)}`,
        { method: 'DELETE' }
      );
      if (selectedAdminMsg?.id === msgId) setSelectedAdminMsg(null);
      await loadAdminMailboxMessages(activeAdminAddress);
      await loadOverview();
      notify('Message deleted');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handlePurgeMailbox = async (addr) => {
    try {
      await adminFetch(`/api/admin/mailbox/${encodeURIComponent(addr)}`, {
        method: 'DELETE',
      });
      if (activeAdminAddress === addr) {
        setActiveAdminAddress('');
        setAdminMessages([]);
        setSelectedAdminMsg(null);
      }
      await loadOverview();
      notify(`Purged mailbox ${addr}`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleClearAnalytics = async () => {
    try {
      await adminFetch('/api/admin/analytics', { method: 'DELETE' });
      notify('Cleared generation & geo logs');
      await loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const slugifyLocal = (text = '') =>
    String(text || '')
      .toLowerCase()
      .trim()
      .replace(/['"`]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 96);

  const openNewBlogEditor = () => {
    setEditingBlogId('');
    setBlogForm(emptyBlogForm);
    setBlogSlugDirty(false);
    setBlogMode('edit');
  };

  const openEditBlogEditor = (post) => {
    setEditingBlogId(post.id);
    setBlogForm({
      title: post.title || '',
      slug: post.slug || '',
      excerpt: post.excerpt || '',
      contentHtml: post.contentHtml || '',
      category: post.category || 'Guides',
      coverImage: post.coverImage || '',
      author: post.author || 'Mangal',
      readTime: post.readTime || '',
      featured: Boolean(post.featured),
      status: post.status === 'draft' ? 'draft' : 'published',
    });
    setBlogSlugDirty(true);
    setBlogMode('edit');
  };

  const handleSaveBlog = async (overrideStatus = null) => {
    const statusToSave = typeof overrideStatus === 'string' ? overrideStatus : blogForm.status;
    setSavingBlog(true);
    try {
      const payload = { ...blogForm, status: statusToSave };
      if (editingBlogId) {
        const res = await adminFetch(`/api/admin/blogs/${editingBlogId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setOverview((prev) => (prev ? { ...prev, blogs: res.blogs || prev.blogs } : prev));
        notify(statusToSave === 'published' ? 'Blog article published live!' : 'Article saved as draft.');
      } else {
        const res = await adminFetch('/api/admin/blogs', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setOverview((prev) => (prev ? { ...prev, blogs: res.blogs || prev.blogs } : prev));
        if (res.post?.id) setEditingBlogId(res.post.id);
        notify(statusToSave === 'published' ? 'New blog article published live!' : 'Draft created.');
      }
      setBlogMode('list');
      await loadOverview();
    } catch (err) {
      notify(err.message || 'Could not save blog post.', 'error');
    } finally {
      setSavingBlog(false);
    }
  };

  const handleToggleBlogStatus = async (post) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    try {
      const res = await adminFetch(`/api/admin/blogs/${post.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      setOverview((prev) => (prev ? { ...prev, blogs: res.blogs || prev.blogs } : prev));
      notify(
        nextStatus === 'published'
          ? `"${post.title}" published live!`
          : `"${post.title}" moved to Draft.`
      );
    } catch (err) {
      notify(err.message || 'Could not change status.', 'error');
    }
  };

  const handleDeleteBlog = async (post) => {
    try {
      const res = await adminFetch(`/api/admin/blogs/${post.id}`, { method: 'DELETE' });
      setOverview((prev) => (prev ? { ...prev, blogs: res.blogs || prev.blogs } : prev));
      notify(`Deleted blog "${post.title}"`);
      if (editingBlogId === post.id) {
        setBlogMode('list');
        setEditingBlogId('');
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCoverFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 450 * 1024) {
      notify('Cover image must be under 450 KB (or paste an image URL instead).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setBlogForm((f) => ({ ...f, coverImage: String(reader.result || '') }));
      notify('Cover image attached!');
    };
    reader.readAsDataURL(file);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      const res = await adminFetch('/api/admin/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      if (res.token) sessionStorage.setItem('vtm_admin_token', res.token);
      setCurrentPw('');
      setNewPw('');
      notify('Admin password updated!');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setChangingPw(false);
    }
  };

  const mainSiteUrl = (() => {
    if (typeof window === 'undefined') return '/';
    const host = window.location.hostname.toLowerCase();
    const proto = window.location.protocol;
    if (overview?.settings?.mainDomain) {
      return `${proto}//${overview.settings.mainDomain}`;
    }
    if (host.startsWith('setup.')) {
      return `${proto}//${host.slice(6)}`;
    }
    return '/';
  })();

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 bg-grid-pattern">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft p-7 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-extrabold text-lg text-slate-900 dark:text-white leading-tight">
                  Verify TempMail
                </h1>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Admin Control Panel
                </p>
              </div>
            </div>
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Admin Password
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500">
                <Lock className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full bg-transparent text-sm text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/25 transition-colors disabled:opacity-50"
            >
              {loggingIn ? 'Authenticating...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
            <a
              href={mainSiteUrl}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Main Site
            </a>
          </div>
        </div>
      </div>
    );
  }

  const allAvailableGenDomains = [
    ...(overview?.customDomains || []).filter((d) => d.isActive).map((d) => ({ domain: d.domain, tag: 'Custom MX' })),
    ...(overview?.cloudPools?.mailtm || []).map((domain) => ({ domain, tag: 'Mail.tm Cloud' })),
    ...(overview?.cloudPools?.guerrilla || []).map((domain) => ({ domain, tag: 'Guerrilla Pool' })),
  ];

  const navItems = [
    {
      id: 'domains',
      label: 'Dashboard & Domains',
      desc: 'Overview, guard & MX pool',
      icon: Globe,
      badge: overview?.customDomains?.filter((d) => d.isActive).length ?? 0,
    },
    {
      id: 'mailboxes',
      label: 'Mailboxes & Inbox',
      desc: 'Active inboxes & messages',
      icon: Mail,
      badge: overview?.mailboxes?.length ?? 0,
    },
    {
      id: 'analytics',
      label: 'Analytics & Locations',
      desc: 'IP, country & charts',
      icon: BarChart3,
      badge: overview?.analytics?.totalGenerated ?? 0,
    },
    {
      id: 'blogs',
      label: 'Blog Posts',
      desc: 'Write & edit articles',
      icon: FileText,
      badge: overview?.blogs?.length ?? 0,
    },
    {
      id: 'settings',
      label: 'Security & Settings',
      desc: 'TTL & password',
      icon: Settings,
    },
  ];

  const activeNav = navItems.find((n) => n.id === tab) || navItems[0];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Sidebar Brand */}
      <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-sm shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-extrabold text-sm text-slate-900 dark:text-white leading-none truncate">
              Verify <span className="text-teal-600 dark:text-teal-400">Admin</span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">Control Dashboard</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Management
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left border transition-all ${
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-teal-500/40 shadow-sm ring-1 ring-teal-500/15'
                  : 'text-slate-700 dark:text-slate-300 border-transparent hover:bg-white/75 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`} />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold truncate leading-tight">{item.label}</p>
                  <p className={`text-[10px] truncate mt-0.5 ${active ? 'text-slate-500 dark:text-slate-300' : 'text-slate-400'}`}>
                    {item.desc}
                  </p>
                </div>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold font-mono shrink-0 ${
                    active
                      ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sidebar Bottom Status & Actions */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border ${
            overview?.smtp?.listening
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-300'
          }`}
        >
          <Server className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {overview?.smtp?.listening ? `Mail: ${overview.smtp.port}` : 'Mail Standby'}
          </span>
        </div>

        <a
          href={mainSiteUrl}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        >
          <span>Open Main Site</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </a>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 text-xs font-semibold transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-amber-300 selection:text-slate-950 dark:selection:bg-amber-400 dark:selection:text-slate-950">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 sticky top-0 h-screen border-r border-slate-200 dark:border-slate-800 bg-slate-100/85 dark:bg-slate-900/95">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-slate-100 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Right Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-lg px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-extrabold text-sm sm:text-base truncate">{activeNav.label}</h1>
              <p className="text-[11px] text-slate-400 truncate hidden sm:block">{activeNav.desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={loadOverview}
              disabled={loadingOverview}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOverview ? 'animate-spin text-teal-500' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {bannerMsg && (
            <div
              className={`p-3.5 rounded-xl border text-sm font-semibold flex items-center justify-between ${
                bannerMsg.type === 'error'
                  ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300'
                  : 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              <span>{bannerMsg.text}</span>
            </div>
          )}

        {/* TAB 1: DASHBOARD & DOMAINS */}
        {tab === 'domains' && (
          <div className="space-y-6">
            {/* KPI Cards (Dashboard Only) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'Custom Mail Domains',
                  val: overview?.customDomains?.filter((d) => d.isActive).length ?? 0,
                  sub: `${overview?.customDomains?.length ?? 0} total configured`,
                },
                {
                  label: 'Active Custom Inboxes',
                  val: overview?.mailboxes?.length ?? 0,
                  sub: 'Synced with main site',
                },
                {
                  label: 'Received Messages',
                  val: overview?.recentMessages?.length ?? 0,
                  sub: `TTL ${overview?.settings?.ttlMinutes || 60} mins`,
                },
                {
                  label: 'Main UI Domain Guard',
                  val: overview?.settings?.mainDomain || overview?.detectedHost || 'Active',
                  sub: 'UI-only (mail blocked)',
                },
              ].map((k) => (
                <div
                  key={k.label}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
                >
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{k.label}</p>
                  <p className="mt-1 text-lg sm:text-2xl font-extrabold truncate">{k.val}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{k.sub}</p>
                </div>
              ))}
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Main Domain Guard + Add Domain */}
            <div className="lg:col-span-5 space-y-6">
              {/* Main UI Domain Guard */}
              <div className="rounded-2xl border border-amber-500/30 bg-white dark:bg-slate-900 p-5">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  Main Website Domain (UI Only)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Apna main website domain yahan set karein. Is domain par <strong>koi bhi temp mail generate, send ya receive nahi hoga</strong>—sirf users ko UI dikhega.
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={mainDomainInput}
                    onChange={(e) => setMainDomainInput(e.target.value)}
                    placeholder="e.g. verifytempmail.com"
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => handleSaveSettings({ mainDomain: mainDomainInput })}
                    disabled={savingSettings}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0"
                  >
                    Save Guard
                  </button>
                </div>

                {/* Public Cloud Pool Toggles */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Public Fallback Domain Pools on Main Site
                  </p>
                  <label className="flex items-center justify-between text-xs sm:text-sm cursor-pointer">
                    <span>Enable Mail.tm Cloud Pool</span>
                    <input
                      type="checkbox"
                      checked={Boolean(overview?.settings?.enableMailtmPool)}
                      onChange={(e) =>
                        handleSaveSettings({ enableMailtmPool: e.target.checked })
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs sm:text-sm cursor-pointer">
                    <span>Enable GuerrillaMail Pool</span>
                    <input
                      type="checkbox"
                      checked={Boolean(overview?.settings?.enableGuerrillaPool)}
                      onChange={(e) =>
                        handleSaveSettings({ enableGuerrillaPool: e.target.checked })
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                  </label>
                </div>
              </div>

              {/* Add Temp Mail Domain */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-500" />
                  Add Other Domain for Temp Mail
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Yahan add kiya gaya domain turant main website ke domain selector me show hoga aur incoming SMTP mails accept karega.
                </p>

                <form onSubmit={handleAddDomain} className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Temp Mail Domain Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newDomain}
                      onChange={(e) => setNewDomain(e.target.value)}
                      placeholder="e.g. inboxverify.xyz"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Display Label
                    </label>
                    <input
                      type="text"
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      placeholder="Custom Mail Domain (MX)"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newDefault}
                      onChange={(e) => setNewDefault(e.target.checked)}
                      className="w-4 h-4 accent-indigo-600"
                    />
                    <span>Set as default domain on main site</span>
                  </label>
                  <button
                    type="submit"
                    disabled={addingDomain}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm disabled:opacity-50"
                  >
                    {addingDomain ? 'Adding...' : 'Add Temp Mail Domain'}
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Custom Domains List + DNS Guide */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <h2 className="font-bold text-base mb-4">
                  Configured Temp Mail Domains ({overview?.customDomains?.length || 0})
                </h2>

                {!overview?.customDomains?.length ? (
                  <div className="text-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    <Globe className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      No custom temp mail domains added yet
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Left side form se apna doosra domain add karein (jaise fastotp.xyz).
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {overview.customDomains.map((d) => {
                      const dnsInfo = dnsResults[d.id];
                      return (
                        <div
                          key={d.id}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                                @{d.domain}
                              </span>
                              {d.isDefault && (
                                <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-bold uppercase">
                                  Default
                                </span>
                              )}
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                  d.isActive
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                                }`}
                              >
                                {d.isActive ? (
                                  <>
                                    <CheckCircle2 className="w-3 h-3" /> Active
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3 h-3" /> Paused
                                  </>
                                )}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleVerifyDns(d)}
                                disabled={checkingDnsId === d.id}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800"
                              >
                                <SearchCheck className="w-3.5 h-3.5 text-cyan-500" />
                                {checkingDnsId === d.id ? 'Checking...' : 'Check DNS'}
                              </button>

                              {!d.isDefault && (
                                <button
                                  onClick={() => handleSetDefaultDomain(d)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10"
                                  title="Set as Default on Main Site"
                                >
                                  <Star className="w-4 h-4" />
                                </button>
                              )}

                              <button
                                onClick={() => handleToggleDomain(d)}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800"
                              >
                                {d.isActive ? 'Disable' : 'Enable'}
                              </button>

                              <button
                                onClick={() => handleDeleteDomain(d)}
                                className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                                title="Delete domain"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {d.label} • Added {formatRelativeTime(d.createdAt)}
                          </p>

                          {dnsInfo && (
                            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] space-y-1">
                              <div>
                                <strong>A Records:</strong>{' '}
                                {dnsInfo.a?.length ? dnsInfo.a.join(', ') : 'None found'}
                              </div>
                              <div>
                                <strong>MX Records:</strong>{' '}
                                {dnsInfo.mx?.length
                                  ? dnsInfo.mx.map((m) => `${m.exchange} (pri ${m.priority})`).join(', ')
                                  : 'No MX record found yet'}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* DNS Instructions */}
              <div className="rounded-2xl border border-indigo-500/25 bg-indigo-50/70 dark:bg-indigo-500/10 p-5 text-xs sm:text-sm space-y-2">
                <h3 className="font-bold text-indigo-950 dark:text-indigo-200">
                  Doosre Domain Se Real Emails Receive Karne Ke Liye (Cloudflare Email Routing)
                </h3>
                <p className="text-indigo-900/80 dark:text-indigo-300 text-xs leading-relaxed">
                  Jis domain ko aapne upar add kiya hai (e.g. <code className="font-mono font-bold">otherdomain.com</code>), use Cloudflare Dashboard me open karein:
                </p>
                <pre className="p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
{`1. Cloudflare -> otherdomain.com -> Email -> Email Routing -> Enable Email Routing
2. Routing rules -> Catch-all address -> Edit -> Action: Send to a Worker -> verify-tempmail
3. Catch-all Status ko Active ON kar dein (Cloudflare MX records auto-add kar dega)`}
                </pre>
              </div>
            </div>
          </div>
          </div>
        )}

        {/* TAB 2: ACTIVE INBOXES & LIVE RECEIVER */}
        {tab === 'mailboxes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Active Mailbox List */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <h2 className="font-bold text-base mb-3">
                  Active Custom Mailboxes ({overview?.mailboxes?.length || 0})
                </h2>
                {!overview?.mailboxes?.length ? (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    No custom-domain mailboxes active yet. Inboxes appear automatically when generated on the main site.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[520px] overflow-y-auto">
                    {overview.mailboxes.map((mb) => {
                      const active = mb.address === activeAdminAddress;
                      return (
                        <div
                          key={mb.address}
                          onClick={() => handleSelectAdminMailbox(mb.address)}
                          className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                            active
                              ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10'
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-xs sm:text-sm font-semibold truncate">
                              {mb.address}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {mb.messageCount} emails • {formatRelativeTime(mb.latestAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyText(mb.address, mb.address);
                              }}
                              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-500"
                              title="Copy address"
                            >
                              {copiedKey === mb.address ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePurgeMailbox(mb.address);
                              }}
                              className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-500"
                              title="Purge mailbox"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Live Inbox & Reader */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col min-h-[480px]">
              {!activeAdminAddress ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 p-8">
                  <Inbox className="w-10 h-10 mb-2" />
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    Select an active mailbox to inspect incoming emails
                  </p>
                  <p className="text-xs mt-1 max-w-sm">
                    Custom domain addresses generated on the main site appear here with live incoming emails.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Inspecting Inbox</p>
                      <p className="font-mono font-bold text-sm sm:text-base truncate">
                        {activeAdminAddress}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => copyText(activeAdminAddress)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </button>
                      <button
                        onClick={() => handleSimulateAdminEmail(activeAdminAddress)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold"
                      >
                        <Send className="w-3.5 h-3.5" /> Test Receive OTP
                      </button>
                    </div>
                  </div>

                  {/* Messages List + Detail */}
                  <div className="mt-4 space-y-3 flex-1">
                    {adminMessages.length === 0 ? (
                      <div className="py-12 text-center text-xs sm:text-sm text-slate-400">
                        Waiting for emails on <span className="font-mono">{activeAdminAddress}</span>...
                      </div>
                    ) : (
                      adminMessages.map((m) => (
                        <div
                          key={m.id}
                          onClick={() => handleReadAdminMessage(m.id)}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                            selectedAdminMsg?.id === m.id
                              ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/10'
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm font-bold truncate">
                              {m.subject}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[11px] text-slate-400">
                                {formatRelativeTime(m.createdAt)}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteAdminMsg(m.id);
                                }}
                                className="text-rose-500 hover:text-rose-600 p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            From: {m.from?.name || m.from?.address}
                          </p>
                          {m.otps?.length > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyText(m.otps[0], `otp_${m.id}`);
                              }}
                              className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-xs font-bold"
                            >
                              <KeyRound className="w-3 h-3" /> OTP: {m.otps[0]}
                            </button>
                          )}
                        </div>
                      ))
                    )}

                    {selectedAdminMsg && (
                      <div className="mt-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase text-slate-400">
                            Message Preview
                          </span>
                          <span className="text-xs text-slate-400">
                            {formatFullDate(selectedAdminMsg.createdAt)}
                          </span>
                        </div>
                        <div
                          className="prose prose-sm max-w-none bg-white text-slate-900 p-4 rounded-lg border border-slate-200 overflow-auto max-h-80"
                          dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(
                              selectedAdminMsg.sanitizedHtml ||
                                selectedAdminMsg.html ||
                                `<pre>${selectedAdminMsg.text || ''}</pre>`
                            ),
                          }}
                        />
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ANALYTICS & GEO LOCATIONS */}
        {tab === 'analytics' && (() => {
          const analytics = overview?.analytics || {
            totalGenerated: 0,
            uniqueCountries: 0,
            uniqueIps: 0,
            countries: [],
            cities: [],
            hourly: [],
            recentLogs: [],
          };
          const topCountry = analytics.countries?.[0];
          const maxHourly = Math.max(1, ...(analytics.hourly || []).map((h) => h.count));
          const q = geoSearch.trim().toLowerCase();
          const filteredLogs = (analytics.recentLogs || []).filter((r) => {
            if (!q) return true;
            return (
              r.address.toLowerCase().includes(q) ||
              r.clientIp.toLowerCase().includes(q) ||
              getCountryLabel(r.country).toLowerCase().includes(q) ||
              (r.city || '').toLowerCase().includes(q) ||
              (r.isp || '').toLowerCase().includes(q)
            );
          });

          return (
            <div className="space-y-6">
              {/* Geo KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Logged Generations</p>
                  <p className="mt-1 text-2xl font-extrabold">{analytics.totalGenerated}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Last 30 days (up to 300 recent)</p>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Unique Countries</p>
                  <p className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    {analytics.uniqueCountries}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Detected via Edge GeoIP</p>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Unique User IPs</p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {analytics.uniqueIps}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Distinct client addresses</p>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Top Country</p>
                  <p className="mt-1 text-lg sm:text-xl font-extrabold truncate">
                    {topCountry
                      ? `${getCountryFlag(topCountry.country)} ${getCountryLabel(topCountry.country)}`
                      : 'No data yet'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {topCountry ? `${topCountry.count} addresses (${topCountry.pct}%)` : 'Waiting for users'}
                  </p>
                </div>
              </div>

              {/* Graphical Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Country Breakdown Bar Chart */}
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-base flex items-center gap-2">
                      <Globe className="w-4 h-4 text-indigo-500" />
                      Addresses by Country
                    </h2>
                    <span className="text-xs text-slate-400">Top {analytics.countries.length} regions</span>
                  </div>

                  {analytics.countries.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400">
                      No generation location data recorded yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {analytics.countries.map((item) => (
                        <div key={item.country} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                              <span className="text-base leading-none">{getCountryFlag(item.country)}</span>
                              <span>{getCountryLabel(item.country)}</span>
                              <span className="text-[11px] font-mono text-slate-400">({item.country})</span>
                            </span>
                            <span className="font-mono text-slate-600 dark:text-slate-300">
                              {item.count} <span className="text-slate-400">({item.pct}%)</span>
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-blue-500 to-emerald-500 transition-all duration-500"
                              style={{ width: `${Math.max(item.pct, 4)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 24-Hour Activity SVG Chart + Top Cities */}
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-bold text-base flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-emerald-500" />
                        24-Hour Generation Activity (UTC)
                      </h2>
                      <span className="text-xs text-slate-400">Peak: {maxHourly}/hr</span>
                    </div>

                    <div className="w-full overflow-x-auto">
                      <svg
                        viewBox="0 0 480 150"
                        className="w-full h-40 overflow-visible"
                        role="img"
                        aria-label="24-hour mailbox generation activity chart"
                      >
                        <defs>
                          <linearGradient id="vtmBarGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#4f46e5" />
                            <stop offset="100%" stopColor="#10b981" />
                          </linearGradient>
                        </defs>
                        {[0.25, 0.5, 0.75, 1].map((g) => (
                          <line
                            key={g}
                            x1="0"
                            y1={120 - g * 100}
                            x2="480"
                            y2={120 - g * 100}
                            stroke="currentColor"
                            className="text-slate-200 dark:text-slate-800"
                            strokeDasharray="3 3"
                          />
                        ))}
                        {(analytics.hourly || []).map((h, idx) => {
                          const barH = h.count > 0 ? Math.max((h.count / maxHourly) * 100, 5) : 2;
                          const x = idx * 20 + 3;
                          const y = 120 - barH;
                          return (
                            <g key={h.hourLabel + idx}>
                              <rect
                                x={x}
                                y={y}
                                width="14"
                                height={barH}
                                rx="4"
                                fill={h.count > 0 ? 'url(#vtmBarGrad)' : 'currentColor'}
                                className={h.count > 0 ? '' : 'text-slate-200 dark:text-slate-800'}
                              >
                                <title>{`${h.hourLabel} UTC: ${h.count} generated`}</title>
                              </rect>
                              {idx % 4 === 0 && (
                                <text
                                  x={x + 7}
                                  y="138"
                                  textAnchor="middle"
                                  className="fill-slate-400 text-[9px] font-mono"
                                >
                                  {h.hourLabel.slice(0, 2)}h
                                </text>
                              )}
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>

                  {/* Top Cities Chips */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      Top Cities
                    </p>
                    {analytics.cities.length === 0 ? (
                      <p className="text-xs text-slate-400">City data appears once Cloudflare traffic arrives.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {analytics.cities.map((c) => (
                          <span
                            key={`${c.city}_${c.country}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                          >
                            <span>{getCountryFlag(c.country)}</span>
                            <span>{c.city}</span>
                            <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-mono text-[10px] font-bold">
                              {c.count}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Detailed IP & Location Table */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-base">Address Generation & IP Log</h2>
                    <p className="text-xs text-slate-400">
                      Every generated temporary email with user IP, city, country & network ISP
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={geoSearch}
                        onChange={(e) => setGeoSearch(e.target.value)}
                        placeholder="Search email, IP, city, country..."
                        className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleClearAnalytics}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear Logs
                    </button>
                  </div>
                </div>

                {filteredLogs.length === 0 ? (
                  <div className="p-10 text-center text-xs sm:text-sm text-slate-400">
                    {geoSearch ? 'No matching logs found.' : 'No generated address logs yet.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="px-4 py-3 font-bold">Generated Email</th>
                          <th className="px-4 py-3 font-bold">IP Address</th>
                          <th className="px-4 py-3 font-bold">Location</th>
                          <th className="px-4 py-3 font-bold">ISP / Network</th>
                          <th className="px-4 py-3 font-bold">Source</th>
                          <th className="px-4 py-3 font-bold">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {filteredLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="px-4 py-3 font-mono font-semibold text-slate-900 dark:text-white">
                              <button
                                type="button"
                                onClick={() => {
                                  setTab('mailboxes');
                                  handleSelectAdminMailbox(log.address);
                                }}
                                className="hover:text-indigo-600 dark:hover:text-indigo-400 hover:underline text-left"
                                title="Inspect this inbox"
                              >
                                {log.address}
                              </button>
                            </td>
                            <td className="px-4 py-3 font-mono">
                              <button
                                type="button"
                                onClick={() => copyText(log.clientIp, `ip_${log.id}`)}
                                className="inline-flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400"
                                title="Copy IP"
                              >
                                <span>{log.clientIp || 'Unknown'}</span>
                                <Copy className="w-3 h-3 opacity-50" />
                              </button>
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1.5 font-medium">
                                <span className="text-base leading-none">{getCountryFlag(log.country)}</span>
                                <span>
                                  {[log.city, log.region, getCountryLabel(log.country)]
                                    .filter(Boolean)
                                    .join(', ')}
                                </span>
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                              {log.isp || '—'}
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold text-[11px]">
                                {log.source}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-400 whitespace-nowrap" title={formatFullDate(log.createdAt)}>
                              {formatRelativeTime(log.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* TAB 4: BLOG CMS WITH TINYMCE */}
        {tab === 'blogs' && (() => {
          const allBlogs = overview?.blogs || [];
          const q = blogSearch.trim().toLowerCase();
          const visibleBlogs = allBlogs.filter((p) => {
            if (blogStatusFilter !== 'all' && p.status !== blogStatusFilter) return false;
            if (!q) return true;
            return (
              (p.title || '').toLowerCase().includes(q) ||
              (p.slug || '').toLowerCase().includes(q) ||
              (p.category || '').toLowerCase().includes(q)
            );
          });

          if (blogMode === 'edit') {
            return (
              <div className="space-y-6">
                {/* Editor Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setBlogMode('list')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      All Articles
                    </button>
                    <div>
                      <h2 className="font-bold text-sm sm:text-base">
                        {editingBlogId ? 'Edit Blog Article' : 'Write New Blog Article'}
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        Powered by TinyMCE Rich Text Editor • Live synced to /blog
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {editingBlogId && blogForm.slug && blogForm.status === 'published' && (
                      <a
                        href={`${mainSiteUrl}/blog/${blogForm.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <Eye className="w-3.5 h-3.5 text-teal-500" />
                        View Live
                      </a>
                    )}
                    {blogForm.status !== 'draft' && (
                      <button
                        type="button"
                        disabled={savingBlog}
                        onClick={() => handleSaveBlog('draft')}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
                      >
                        Save as Draft
                      </button>
                    )}
                    {blogForm.status === 'draft' && (
                      <button
                        type="button"
                        disabled={savingBlog}
                        onClick={() => handleSaveBlog('published')}
                        className="px-3.5 py-2 rounded-xl border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-500/10 disabled:opacity-50"
                      >
                        Publish Live
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={savingBlog}
                      onClick={() => handleSaveBlog()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {savingBlog
                        ? 'Saving...'
                        : blogForm.status === 'draft'
                        ? 'Save Draft'
                        : editingBlogId
                        ? 'Update & Publish'
                        : 'Publish Article'}
                    </button>
                  </div>
                </div>

                {/* Editor Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Title, Slug, Excerpt & TinyMCE */}
                  <div className="lg:col-span-8 space-y-5">
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5">
                          Article Title *
                        </label>
                        <input
                          type="text"
                          value={blogForm.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBlogForm((f) => ({
                              ...f,
                              title: val,
                              slug: blogSlugDirty ? f.slug : slugifyLocal(val),
                            }));
                          }}
                          placeholder="e.g. How Disposable Emails Block Marketing Trackers"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-teal-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5">
                          URL Slug (/blog/...)
                        </label>
                        <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 overflow-hidden">
                          <span className="px-3 py-2 text-xs font-mono text-slate-400 border-r border-slate-200 dark:border-slate-800">
                            /blog/
                          </span>
                          <input
                            type="text"
                            value={blogForm.slug}
                            onChange={(e) => {
                              setBlogSlugDirty(true);
                              setBlogForm((f) => ({ ...f, slug: slugifyLocal(e.target.value) }));
                            }}
                            placeholder="my-article-slug"
                            className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm font-mono outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5">
                          Short Excerpt / SEO Summary
                        </label>
                        <textarea
                          rows={2}
                          value={blogForm.excerpt}
                          onChange={(e) => setBlogForm((f) => ({ ...f, excerpt: e.target.value }))}
                          placeholder="2-sentence summary shown on the /blog cards and under the article headline..."
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-teal-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5">
                          Article Content (TinyMCE Editor)
                        </label>
                        <TinyMceEditor
                          editorId={`vtm-tinymce-${editingBlogId || 'new'}`}
                          value={blogForm.contentHtml}
                          onChange={(html) => setBlogForm((f) => ({ ...f, contentHtml: html }))}
                          theme={theme}
                          height={480}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right: Meta Settings & Cover Image */}
                  <div className="lg:col-span-4 space-y-5">
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                      <h3 className="font-bold text-sm">Publishing &amp; Metadata</h3>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">
                          Visibility Status
                        </label>
                        <select
                          value={blogForm.status}
                          onChange={(e) => setBlogForm((f) => ({ ...f, status: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm outline-none focus:border-teal-500"
                        >
                          <option value="published">Published (Live on /blog)</option>
                          <option value="draft">Draft (Hidden from public)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">
                          Category
                        </label>
                        <select
                          value={blogForm.category}
                          onChange={(e) => setBlogForm((f) => ({ ...f, category: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm outline-none focus:border-teal-500"
                        >
                          <option value="Privacy">Privacy</option>
                          <option value="Security">Security</option>
                          <option value="Guides">Guides</option>
                          <option value="Engineering">Engineering</option>
                          <option value="Updates">Updates</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">
                          Author Name
                        </label>
                        <input
                          type="text"
                          value={blogForm.author}
                          onChange={(e) => setBlogForm((f) => ({ ...f, author: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm outline-none focus:border-teal-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">
                          Read Time (blank = auto)
                        </label>
                        <input
                          type="text"
                          value={blogForm.readTime}
                          onChange={(e) => setBlogForm((f) => ({ ...f, readTime: e.target.value }))}
                          placeholder="e.g. 5 min read"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm outline-none focus:border-teal-500"
                        />
                      </div>

                      <label className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 cursor-pointer text-xs sm:text-sm font-medium">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          Feature at top of /blog
                        </span>
                        <input
                          type="checkbox"
                          checked={Boolean(blogForm.featured)}
                          onChange={(e) => setBlogForm((f) => ({ ...f, featured: e.target.checked }))}
                          className="w-4 h-4 accent-teal-600"
                        />
                      </label>
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                      <h3 className="font-bold text-sm">Cover Image (Optional)</h3>
                      <input
                        type="url"
                        value={blogForm.coverImage}
                        onChange={(e) => setBlogForm((f) => ({ ...f, coverImage: e.target.value }))}
                        placeholder="https://... or upload below"
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs outline-none focus:border-teal-500"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                          <span>Upload Image (≤450KB)</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCoverFileSelect}
                            className="hidden"
                          />
                        </label>
                        {blogForm.coverImage && (
                          <button
                            type="button"
                            onClick={() => setBlogForm((f) => ({ ...f, coverImage: '' }))}
                            className="text-xs text-rose-500 font-semibold hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      {blogForm.coverImage && (
                        <img
                          src={blogForm.coverImage}
                          alt="Cover preview"
                          className="w-full h-36 object-cover rounded-xl border border-slate-200 dark:border-slate-800"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div className="space-y-6">
              {/* Blog Manager Toolbar */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all', label: `All (${allBlogs.length})` },
                    { id: 'published', label: `Published (${allBlogs.filter((b) => b.status === 'published').length})` },
                    { id: 'draft', label: `Drafts (${allBlogs.filter((b) => b.status === 'draft').length})` },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setBlogStatusFilter(st.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        blogStatusFilter === st.id
                          ? 'bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={blogSearch}
                      onChange={(e) => setBlogSearch(e.target.value)}
                      placeholder="Search blog posts..."
                      className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs outline-none focus:border-teal-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={openNewBlogEditor}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Write New Article
                  </button>
                </div>
              </div>

              {/* Blog Posts List */}
              {visibleBlogs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
                  <FileText className="w-9 h-9 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    No blog articles match your filter
                  </p>
                  <button
                    type="button"
                    onClick={openNewBlogEditor}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create Your First Article
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-100 dark:border-slate-800">
                        <tr>
                          <th className="px-4 py-3 font-bold w-14 text-center">S.No</th>
                          <th className="px-4 py-3 font-bold">Article</th>
                          <th className="px-4 py-3 font-bold">Category</th>
                          <th className="px-4 py-3 font-bold">Author</th>
                          <th className="px-4 py-3 font-bold">Status</th>
                          <th className="px-4 py-3 font-bold">Updated</th>
                          <th className="px-4 py-3 font-bold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {visibleBlogs.map((post, idx) => (
                          <tr
                            key={post.id}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-4 py-3.5 whitespace-nowrap text-center font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3.5 max-w-md">
                              <div className="flex items-start gap-3">
                                {post.coverImage ? (
                                  <img
                                    src={post.coverImage}
                                    alt={post.title}
                                    className="w-12 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 mt-0.5"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0 mt-0.5">
                                    <FileText className="w-4 h-4" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug line-clamp-1">
                                    {post.title}
                                  </p>
                                  <p className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
                                    /blog/{post.slug} • {post.readTime}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold">
                                {post.category}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-700 dark:text-slate-300">
                              {post.author || 'Mangal'}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleBlogStatus(post)}
                                  title={
                                    post.status === 'published'
                                      ? 'Click to change to Draft'
                                      : 'Click to Publish Live'
                                  }
                                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase cursor-pointer transition-colors ${
                                    post.status === 'published'
                                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25'
                                  }`}
                                >
                                  {post.status}
                                </button>
                                {post.featured && (
                                  <span
                                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-400/20 text-amber-700 dark:text-amber-300 text-[10px] font-bold"
                                    title="Featured on /blog"
                                  >
                                    <Sparkles className="w-3 h-3" />
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap text-slate-400">
                              {formatRelativeTime(post.updatedAt || post.publishedAt)}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                {post.status === 'published' && (
                                  <a
                                    href={`${mainSiteUrl}/blog/${post.slug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                                    title="View Live"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openEditBlogEditor(post)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  <Pencil className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteBlog(post)}
                                  className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                                  title="Delete Article"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* TAB 5: SETTINGS */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <h2 className="font-bold text-base">Retention & Expiration</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  Message Auto-Expire TTL (Minutes: 5–1440)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={5}
                    max={1440}
                    value={ttlInput}
                    onChange={(e) => setTtlInput(Number(e.target.value))}
                    className="w-32 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                  />
                  <button
                    onClick={() => handleSaveSettings({ ttlMinutes: Number(ttlInput) })}
                    disabled={savingSettings}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    Save TTL
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h2 className="font-bold text-base mb-3">Change Admin Password</h2>
              <form onSubmit={handleChangePassword} className="space-y-3">
                <input
                  type="password"
                  required
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  placeholder="Current password"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={changingPw}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  {changingPw ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </div>
        )}
        </main>
      </div>
    </div>
  );
}
