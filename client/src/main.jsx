import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AdminPanel from './components/AdminPanel';
import './index.css';

function Root() {
  const isAdmin =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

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
