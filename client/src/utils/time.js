export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(isoString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatBytes(bytes = 0) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const AVATAR_PALETTES = [
  'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/20',
  'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/20',
  'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/20',
  'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/20',
  'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/20',
  'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/20',
];

export function getSenderAvatar(from = {}) {
  const nameOrEmail = (from.name || from.address || '?').trim();
  const initials = nameOrEmail
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'V';

  let hash = 0;
  for (let i = 0; i < nameOrEmail.length; i++) {
    hash = nameOrEmail.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
  return { initials, palette };
}
