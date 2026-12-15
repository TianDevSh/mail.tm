import type { Language, MailTmMessageSummary } from '../types/mailtm';

export function formatBytes(bytes: number | undefined): string {
  if (bytes === undefined || !Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value >= 10 ? value.toFixed(1) : value.toFixed(2)} ${units[unitIndex]}`;
}

export function formatTimestamp(iso: string | undefined, lang: Language): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const locale = lang === 'id' ? 'id-ID' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(iso: string | undefined, lang: Language, nowMs = Date.now()): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diffSec = Math.round((date.getTime() - nowMs) / 1000);
  const absSec = Math.abs(diffSec);

  if (absSec < 60) {
    return lang === 'id' ? 'baru saja' : 'just now';
  }
  const rtf = new Intl.RelativeTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', { numeric: 'auto' });
  if (absSec < 3600) {
    return rtf.format(Math.round(diffSec / 60), 'minute');
  }
  if (absSec < 86400) {
    return rtf.format(Math.round(diffSec / 3600), 'hour');
  }
  return rtf.format(Math.round(diffSec / 86400), 'day');
}

export function generateRandomUsername(): string {
  const adjectives = ['kilat', 'senja', 'embun', 'bayu', 'langit', 'prima', 'nusa', 'cakra', 'surya', 'riuh'];
  const nouns = ['pos', 'surat', 'awan', 'kertas', 'kotak', 'pesan', 'jejak', 'sinar', 'waktu', 'nada'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(100 + Math.random() * 9000);
  return `${adj}${noun}${num}`;
}

export function generateStrongPassword(length = 16): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const array = new Uint32Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array);
  } else {
    for (let i = 0; i < length; i += 1) {
      array[i] = Math.floor(Math.random() * 0xffffffff);
    }
  }
  return Array.from(array, (n) => chars[n % chars.length]).join('');
}

export function sanitizeUsernameInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '');
}

export function redactSensitiveText(input: string): string {
  return input
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .replace(/"(token|password)"\s*:\s*"[^"]*"/gi, '"$1":"[REDACTED]"');
}

export function computeSessionStats(messages: MailTmMessageSummary[], quota: number, used: number) {
  const loadedCount = messages.length;
  const unreadOnPage = messages.filter((m) => !m.seen).length;
  const readOnPage = loadedCount - unreadOnPage;
  const totalLoadedSize = messages.reduce((acc, m) => acc + (m.size ?? 0), 0);
  const attachmentMessagesCount = messages.filter((m) => m.hasAttachments).length;
  const quotaPct = quota > 0 ? Math.min(100, Math.round((used / quota) * 100)) : 0;

  return {
    loadedCount,
    unreadOnPage,
    readOnPage,
    totalLoadedSize,
    attachmentMessagesCount,
    quotaPct,
  };
}
