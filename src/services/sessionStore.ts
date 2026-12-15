import type { AppPreferences, MailboxSession } from '../types/mailtm';

const SESSION_KEY = 'kilatpos_active_session_v1';
const PREFS_KEY = 'kilatpos_preferences_v1';

let memorySession: MailboxSession | null = null;

export const defaultPreferences: AppPreferences = {
  language: 'id',
  loadRemoteImagesByDefault: false,
  browserNotifications: false,
};

export function loadSession(): MailboxSession | null {
  if (memorySession) return memorySession;
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MailboxSession>;
    if (
      typeof parsed.accountId === 'string' &&
      typeof parsed.address === 'string' &&
      typeof parsed.token === 'string' &&
      parsed.token.length > 0
    ) {
      memorySession = {
        accountId: parsed.accountId,
        address: parsed.address,
        token: parsed.token,
        createdAt: parsed.createdAt,
        isDemo: Boolean(parsed.isDemo),
      };
      return memorySession;
    }
  } catch {
    return null;
  }
  return null;
}

export function saveSession(session: MailboxSession): void {
  memorySession = session;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Keep memory session if sessionStorage is unavailable
  }
}

export function clearLocalSession(): void {
  memorySession = null;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadPreferences(): AppPreferences {
  if (typeof window === 'undefined') return defaultPreferences;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return defaultPreferences;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      language: parsed.language === 'en' ? 'en' : 'id',
      loadRemoteImagesByDefault: Boolean(parsed.loadRemoteImagesByDefault),
      browserNotifications: Boolean(parsed.browserNotifications),
    };
  } catch {
    return defaultPreferences;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
