import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AdminPanel from './components/AdminPanel';
import './index.css';

function isAdminHostOrFallback() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  const path = window.location.pathname;

  // Dedicated admin subdomain (e.g. setup.verifytempmail.com)
  if (host.startsWith('setup.')) {
    return true;
  }

  // Fallback /admin path allowed ONLY on localhost or direct IP during setup
  const isLocalOrIp =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

  return isLocalOrIp && path.startsWith('/admin');
}

function Root() {
  const isAdmin = isAdminHostOrFallback();

  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('vtm_theme', next);
    } catch {}
  };

  if (isAdmin) {
    return <AdminPanel theme={theme} onToggleTheme={toggleTheme} />;
  }

  return <App />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
