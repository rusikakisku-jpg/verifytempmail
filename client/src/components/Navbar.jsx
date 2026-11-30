import React, { useState } from 'react';
import {
  ShieldCheck,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  History,
  Code2,
  Menu,
  X,
} from 'lucide-react';
import { handleSpaLinkClick } from './InfoPages';

export default function Navbar({
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  historyCount,
  onOpenHistory,
  onOpenApi,
  currentPath,
  onNavigate,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavJump = (e, hash) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (currentPath !== '/') {
      onNavigate('/');
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isBlog = currentPath === '/blog' || currentPath.startsWith('/blog/');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            setMobileMenuOpen(false);
            handleSpaLinkClick(e, '/', onNavigate);
          }}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-emerald-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white leading-none">
              Verify <span className="text-indigo-600 dark:text-indigo-400">TempMail</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-0.5 hidden sm:block">
              Private Disposable Email
            </span>
          </div>
        </a>

        {/* Clean Centered Navigation */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <a
            href="/"
            onClick={(e) => handleSpaLinkClick(e, '/', onNavigate)}
            className={`px-3.5 py-2 rounded-xl transition-colors ${
              currentPath === '/'
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-500/10'
                : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900'
            }`}
          >
            Inbox
          </a>
          <a
            href="#features"
            onClick={(e) => handleNavJump(e, '#features')}
            className="px-3.5 py-2 rounded-xl hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900 transition-colors"
          >
            Features
          </a>
          <a
            href="/blog"
            onClick={(e) => handleSpaLinkClick(e, '/blog', onNavigate)}
            className={`px-3.5 py-2 rounded-xl transition-colors ${
              isBlog
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-500/10'
                : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900'
            }`}
          >
            Blog
          </a>
          <a
            href="/security"
            onClick={(e) => handleSpaLinkClick(e, '/security', onNavigate)}
            className={`px-3.5 py-2 rounded-xl transition-colors ${
              currentPath === '/security'
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-500/10'
                : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900'
            }`}
          >
            Security
          </a>
          <a
            href="/api-docs"
            onClick={(e) => handleSpaLinkClick(e, '/api-docs', onNavigate)}
            className={`px-3.5 py-2 rounded-xl transition-colors ${
              currentPath === '/api-docs'
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-500/10'
                : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900'
            }`}
          >
            API
          </a>
          <a
            href="/contact"
            onClick={(e) => handleSpaLinkClick(e, '/contact', onNavigate)}
            className={`px-3.5 py-2 rounded-xl transition-colors ${
              currentPath === '/contact'
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-500/10'
                : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900'
            }`}
          >
            Contact
          </a>
        </nav>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-2">
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </div>

          <button
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            title="Saved Mailbox Vault"
          >
            <History className="w-4 h-4 text-indigo-500" />
            <span className="hidden sm:inline">Vault</span>
            {historyCount > 0 && (
              <span className="px-1.5 py-0.5 text-[11px] rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-bold">
                {historyCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenApi}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            title="Quick API Reference"
          >
            <Code2 className="w-4 h-4 text-cyan-500" />
            <span className="hidden lg:inline">Quick API</span>
          </button>

          <button
            onClick={onToggleSound}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            title={soundEnabled ? 'Mute sound alerts' : 'Enable sound alerts'}
            aria-label="Toggle sound alerts"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-500" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={onToggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1 text-sm font-semibold">
          <a
            href="/"
            onClick={(e) => {
              setMobileMenuOpen(false);
              handleSpaLinkClick(e, '/', onNavigate);
            }}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Live Inbox
          </a>
          <a
            href="#features"
            onClick={(e) => handleNavJump(e, '#features')}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Features
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              setMobileMenuOpen(false);
              handleSpaLinkClick(e, '/blog', onNavigate);
            }}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Blog & Guides
          </a>
          <a
            href="/security"
            onClick={(e) => {
              setMobileMenuOpen(false);
              handleSpaLinkClick(e, '/security', onNavigate);
            }}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Security
          </a>
          <a
            href="/api-docs"
            onClick={(e) => {
              setMobileMenuOpen(false);
              handleSpaLinkClick(e, '/api-docs', onNavigate);
            }}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Developer API
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              setMobileMenuOpen(false);
              handleSpaLinkClick(e, '/contact', onNavigate);
            }}
            className="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            Contact
          </a>
        </div>
      )}
    </header>
  );
}
