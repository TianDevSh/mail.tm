import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Home,
  Inbox,
  LogIn,
  Plus,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { CreateMailboxSheet } from './components/CreateMailboxSheet';
import { DashboardStats } from './components/DashboardStats';
import { InboxList } from './components/InboxList';
import { LandingPage } from './components/LandingPage';
import { MessageDetailSheet } from './components/MessageDetailSheet';
import { SettingsView } from './components/SettingsView';
import { SpotlightCard } from './components/SpotlightCard';
import {
  DEMO_ACCOUNT,
  DEMO_DOMAINS,
  DEMO_MESSAGES,
  getDemoSource,
  getDemoSummaries,
} from './data/demoSeed';
import { translations } from './i18n/translations';
import { mailTmClient } from './services/mailTmClient';
import { MercureRealtimeController } from './services/realtimeService';
import {
  clearLocalSession,
  loadPreferences,
  loadSession,
  savePreferences,
  saveSession,
} from './services/sessionStore';
import {
  MailTmApiError,
  type AppPreferences,
  type HydraView,
  type MailboxSession,
  type MailTmAccount,
  type MailTmAttachment,
  type MailTmDomain,
  type MailTmMessageDetail,
  type MailTmMessageSummary,
  type MailTmSource,
  type RealtimeStatus,
} from './types/mailtm';
import { EASE_OUT_EXPO, SPRING_SHEET, SPRING_SNAPPY } from './utils/motion';

type ActiveTab = 'home' | 'inbox' | 'settings';

function isDemoParamActive(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('demo') === '1';
}

function isAppParamActive(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('app') === '1' || params.get('autostart') === '1';
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [isDemo, setIsDemo] = useState<boolean>(() => isDemoParamActive());
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences());
  const t = translations[preferences.language];

  const [showLanding, setShowLanding] = useState<boolean>(
    () => !isDemoParamActive() && !isAppParamActive() && loadSession() === null
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [session, setSession] = useState<MailboxSession | null>(() => {
    if (isDemoParamActive()) {
      return {
        accountId: DEMO_ACCOUNT.id,
        address: DEMO_ACCOUNT.address,
        token: 'demo-session-token',
        createdAt: DEMO_ACCOUNT.createdAt,
        isDemo: true,
      };
    }
    return loadSession();
  });

  const [account, setAccount] = useState<MailTmAccount | null>(() =>
    isDemoParamActive() ? DEMO_ACCOUNT : null
  );
  const [domains, setDomains] = useState<MailTmDomain[]>(() =>
    isDemoParamActive() ? DEMO_DOMAINS : []
  );
  const [domainsLoading, setDomainsLoading] = useState(false);

  // Demo state store when ?demo=1 is active
  const [demoMessages, setDemoMessages] = useState<MailTmMessageDetail[]>(() =>
    isDemoParamActive() ? DEMO_MESSAGES : []
  );

  const [messages, setMessages] = useState<MailTmMessageSummary[]>(() =>
    isDemoParamActive() ? getDemoSummaries(DEMO_MESSAGES) : []
  );
  const [totalItems, setTotalItems] = useState<number>(() =>
    isDemoParamActive() ? DEMO_MESSAGES.length : 0
  );
  const [page, setPage] = useState(1);
  const [view, setView] = useState<HydraView>({});
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>(() =>
    isDemoParamActive() ? 'connected' : 'disconnected'
  );

  const [copiedAddress, setCopiedAddress] = useState(false);
  const [heroRefreshSpin, setHeroRefreshSpin] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sheets
  const [createSheetOpen, setCreateSheetOpen] = useState(false);
  const [createSheetMode, setCreateSheetMode] = useState<'create' | 'login'>('create');
  const [deleteConfirmSheetOpen, setDeleteConfirmSheetOpen] = useState(false);

  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [messageDetail, setMessageDetail] = useState<MailTmMessageDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [markReadFailed, setMarkReadFailed] = useState(false);

  const knownMessageIdsRef = useRef<Set<string>>(
    new Set(isDemoParamActive() ? DEMO_MESSAGES.map((m) => m.id) : [])
  );
  const prefsRef = useRef(preferences);
  prefsRef.current = preferences;

  const mapErrorMessage = useCallback(
    (err: unknown): string => {
      if (err instanceof MailTmApiError) {
        return t.errors[err.code] ?? t.errorGeneric;
      }
      return t.errorGeneric;
    },
    [t]
  );

  const handleUpdatePreferences = (next: AppPreferences) => {
    setPreferences(next);
    savePreferences(next);
  };

  const [domainsError, setDomainsError] = useState<string | null>(null);

  const fetchDomains = useCallback(
    async (forceRefresh = false) => {
      if (isDemo || session?.isDemo) {
        setDomains(DEMO_DOMAINS);
        setDomainsError(null);
        return;
      }
      setDomainsLoading(true);
      setDomainsError(null);
      try {
        const res = await mailTmClient.listDomains(1, forceRefresh);
        setDomains(res.items);
      } catch (err) {
        setDomainsError(mapErrorMessage(err));
      } finally {
        setDomainsLoading(false);
      }
    },
    [isDemo, mapErrorMessage, session?.isDemo]
  );

  const handleClearLocalSession = useCallback(() => {
    clearLocalSession();
    setSession(null);
    setAccount(null);
    setMessages([]);
    setTotalItems(0);
    setView({});
    setPage(1);
    setInboxError(null);
    setSelectedMessageId(null);
    setMessageDetail(null);
    setRealtimeStatus('disconnected');
    knownMessageIdsRef.current = new Set();
    if (!isDemoParamActive()) {
      setIsDemo(false);
      setDemoMessages([]);
    }
  }, []);

  const loadInboxAndAccount = useCallback(
    async (targetSession: MailboxSession, targetPage = page, notifyNew = false) => {
      if (targetSession.isDemo) {
        const summaries = getDemoSummaries(demoMessages);
        setMessages(summaries);
        setTotalItems(summaries.length);
        setView({});
        return;
      }

      setInboxLoading(true);
      setInboxError(null);

      try {
        const [meData, listData] = await Promise.all([
          mailTmClient.getMe(targetSession.token),
          mailTmClient.listMessages(targetSession.token, targetPage),
        ]);

        setAccount(meData);
        setMessages(listData.items);
        setTotalItems(listData.totalItems);
        setView(listData.view);

        if (
          notifyNew &&
          prefsRef.current.browserNotifications &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          for (const msg of listData.items) {
            if (!msg.seen && !knownMessageIdsRef.current.has(msg.id)) {
              new Notification(msg.from?.name || msg.from?.address || 'KilatPos', {
                body: msg.subject || t.temporaryInbox,
              });
            }
          }
        }

        for (const msg of listData.items) {
          knownMessageIdsRef.current.add(msg.id);
        }
      } catch (err) {
        if (err instanceof MailTmApiError && err.status === 401) {
          handleClearLocalSession();
          setInboxError(t.errors.UNAUTHORIZED);
        } else {
          setInboxError(mapErrorMessage(err));
        }
      } finally {
        setInboxLoading(false);
      }
    },
    [demoMessages, handleClearLocalSession, mapErrorMessage, page, t]
  );

  // Active session bootstrap (domains are fetched on-demand when CreateMailboxSheet opens)

  useEffect(() => {
    if (!session) return;
    if (session.isDemo) {
      setRealtimeStatus('connected');
      return;
    }

    void loadInboxAndAccount(session, page, false);

    const controller = new MercureRealtimeController({
      accountId: session.accountId,
      token: session.token,
      onStatusChange: (status) => setRealtimeStatus(status),
      onAccountEvent: () => {
        void loadInboxAndAccount(session, 1, true);
      },
      onUnauthorized: () => {
        handleClearLocalSession();
        setInboxError(t.errors.UNAUTHORIZED);
      },
    });

    controller.start();
    return () => {
      controller.stop();
    };
  }, [session?.accountId, session?.token, session?.isDemo]);

  // Keep demo summary list synced when demo messages mutate
  useEffect(() => {
    if (!session?.isDemo) return;
    const summaries = getDemoSummaries(demoMessages);
    setMessages(summaries);
    setTotalItems(summaries.length);
  }, [demoMessages, session?.isDemo]);

  const handleCopyAddress = async () => {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account.address);
      setCopiedAddress(true);
      showToast(t.addressCopied);
      window.setTimeout(() => setCopiedAddress(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCreateAccountAndLogin = async (address: string, password: string) => {
    if (isDemo) {
      const createdAccount: MailTmAccount = {
        ...DEMO_ACCOUNT,
        id: `demo-${Date.now()}`,
        address,
        used: 0,
        createdAt: new Date().toISOString(),
      };
      const nextSession: MailboxSession = {
        accountId: createdAccount.id,
        address,
        token: 'demo-session-token',
        createdAt: createdAccount.createdAt,
        isDemo: true,
      };
      setDemoMessages([]);
      setAccount(createdAccount);
      setSession(nextSession);
      setPage(1);
      setInboxError(null);
      setShowLanding(false);
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return {};
    }

    let canonicalAddress = address;
    try {
      const created = await mailTmClient.createAccount(address, password);
      if (created?.address) {
        canonicalAddress = created.address;
      }
    } catch (err) {
      return { errorMessage: mapErrorMessage(err) };
    }

    try {
      const tokenRes = await mailTmClient.createToken(canonicalAddress, password);
      const me = await mailTmClient.getMe(tokenRes.token);
      const nextSession: MailboxSession = {
        accountId: me.id,
        address: me.address,
        token: tokenRes.token,
        createdAt: me.createdAt,
      };
      saveSession(nextSession);
      setAccount(me);
      setSession(nextSession);
      setPage(1);
      setInboxError(null);
      setShowLanding(false);
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return {};
    } catch {
      // Account exists on server, token step failed -> offer retry login without recreating account
      return { accountCreatedOnly: true };
    }
  };

  const handleLoginExisting = async (address: string, password: string) => {
    if (isDemo) {
      const nextSession: MailboxSession = {
        accountId: DEMO_ACCOUNT.id,
        address,
        token: 'demo-session-token',
        createdAt: new Date().toISOString(),
        isDemo: true,
      };
      setAccount({ ...DEMO_ACCOUNT, address });
      setSession(nextSession);
      setInboxError(null);
      setShowLanding(false);
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return {};
    }

    try {
      const tokenRes = await mailTmClient.createToken(address, password);
      const me = await mailTmClient.getMe(tokenRes.token);
      const nextSession: MailboxSession = {
        accountId: me.id,
        address: me.address,
        token: tokenRes.token,
        createdAt: me.createdAt,
      };
      saveSession(nextSession);
      setAccount(me);
      setSession(nextSession);
      setPage(1);
      setInboxError(null);
      setShowLanding(false);
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return {};
    } catch (err) {
      return { errorMessage: mapErrorMessage(err) };
    }
  };

  const handleMarkAsRead = async (messageId: string) => {
    if (!session) return;
    if (session.isDemo) {
      setDemoMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, seen: true } : m))
      );
      setMessageDetail((prev) => (prev && prev.id === messageId ? { ...prev, seen: true } : prev));
      setMarkReadFailed(false);
      return;
    }

    try {
      const res = await mailTmClient.markMessageRead(session.token, messageId);
      const seenVal = Boolean(res?.seen ?? true);
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, seen: seenVal } : m)));
      setMessageDetail((prev) =>
        prev && prev.id === messageId ? { ...prev, seen: seenVal } : prev
      );
      setMarkReadFailed(false);
    } catch {
      setMarkReadFailed(true);
    }
  };

  const handleSelectMessage = async (summary: MailTmMessageSummary) => {
    if (!session) return;
    setSelectedMessageId(summary.id);
    setMessageDetail(null);
    setDetailError(null);
    setMarkReadFailed(false);

    if (session.isDemo) {
      const found = demoMessages.find((m) => m.id === summary.id);
      if (!found) {
        setDetailError(t.messageNotFound);
        return;
      }
      setMessageDetail(found);
      if (!found.seen) {
        void handleMarkAsRead(found.id);
      }
      return;
    }

    setDetailLoading(true);
    try {
      const detail = await mailTmClient.getMessage(session.token, summary.id);
      setMessageDetail(detail);
      if (!detail.seen) {
        void handleMarkAsRead(detail.id);
      }
    } catch (err) {
      if (err instanceof MailTmApiError && err.status === 404) {
        setDetailError(t.messageNotFound);
        void loadInboxAndAccount(session, page, false);
      } else {
        setDetailError(mapErrorMessage(err));
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!session) return;
    const deletedLabel = preferences.language === 'id' ? 'Pesan dihapus' : 'Message deleted';
    if (session.isDemo) {
      setDemoMessages((prev) => prev.filter((m) => m.id !== messageId));
      showToast(deletedLabel);
      return;
    }

    await mailTmClient.deleteMessage(session.token, messageId);
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    setTotalItems((prev) => Math.max(0, prev - 1));
    showToast(deletedLabel);
    void loadInboxAndAccount(session, page, false);
  };

  const handleDownloadMessage = async (messageId: string) => {
    if (!session) return;
    if (session.isDemo) {
      const found = demoMessages.find((m) => m.id === messageId);
      if (!found) return;
      const src = getDemoSource(found);
      triggerBlobDownload(new Blob([src.data], { type: 'message/rfc822' }), `${messageId}.eml`);
      return;
    }

    const res = await mailTmClient.downloadMessageBinary(session.token, messageId);
    triggerBlobDownload(res.blob, res.filename);
  };

  const handleDownloadAttachment = async (messageId: string, attachment: MailTmAttachment) => {
    if (!session) return;
    if (session.isDemo) {
      const sample = `Lampiran demo untuk ${attachment.filename}\nUkuran: ${attachment.size ?? 0} bytes\n`;
      triggerBlobDownload(
        new Blob([sample], { type: attachment.contentType || 'application/octet-stream' }),
        attachment.filename
      );
      return;
    }

    const res = await mailTmClient.downloadAttachmentBinary(
      session.token,
      messageId,
      attachment.id,
      attachment.contentType
    );
    triggerBlobDownload(res.blob, attachment.filename || `attachment-${attachment.id}`);
  };

  const handleFetchSource = async (sourceId: string): Promise<MailTmSource> => {
    if (!session) {
      throw new Error('No active session');
    }
    if (session.isDemo) {
      const found = demoMessages.find((m) => m.id === sourceId);
      if (!found) throw new Error('Not found');
      return getDemoSource(found);
    }
    return mailTmClient.getSource(session.token, sourceId);
  };

  const handleDeleteAccountPermanently = async () => {
    if (!session) return;
    if (!session.isDemo) {
      await mailTmClient.deleteAccount(session.token, session.accountId);
    }
    handleClearLocalSession();
    setActiveTab('home');
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    if (session && !session.isDemo) {
      void loadInboxAndAccount(session, nextPage, false);
    }
  };

  const openCreateModal = (mode: 'create' | 'login') => {
    setCreateSheetMode(mode);
    setCreateSheetOpen(true);
    void fetchDomains(false);
  };

  const unreadCount = useMemo(() => messages.filter((m) => !m.seen).length, [messages]);
  const addressParts = account?.address ? account.address.split('@') : null;
  const localPart = addressParts?.[0] ?? t.appName;
  const domainPart = addressParts?.[1] ? `@${addressParts[1]}` : t.heroEmptySubtitle;
  const anySheetOpen = createSheetOpen || Boolean(selectedMessageId) || deleteConfirmSheetOpen;

  const handleCloseMessageDetail = useCallback(() => {
    setSelectedMessageId(null);
    setMessageDetail(null);
    setDetailError(null);
  }, []);

  const handleCloseCreateSheet = useCallback(() => {
    setCreateSheetOpen(false);
  }, []);

  const handleUserClearLocalSession = useCallback(() => {
    handleClearLocalSession();
    showToast(preferences.language === 'id' ? 'Sesi lokal dibersihkan' : 'Local session cleared');
  }, [handleClearLocalSession, preferences.language, showToast]);

  const handleStartDemo = useCallback(() => {
    setIsDemo(true);
    setAccount(DEMO_ACCOUNT);
    setDomains(DEMO_DOMAINS);
    setDomainsError(null);
    setDemoMessages(DEMO_MESSAGES);
    setMessages(getDemoSummaries(DEMO_MESSAGES));
    setTotalItems(DEMO_MESSAGES.length);
    setView({});
    setPage(1);
    setInboxError(null);
    setSearchQuery('');
    setSelectedMessageId(null);
    setMessageDetail(null);
    setSession({
      accountId: DEMO_ACCOUNT.id,
      address: DEMO_ACCOUNT.address,
      token: 'demo-session-token',
      createdAt: DEMO_ACCOUNT.createdAt,
      isDemo: true,
    });
    setRealtimeStatus('connected');
    knownMessageIdsRef.current = new Set(DEMO_MESSAGES.map((m) => m.id));
    setActiveTab('home');
    setShowLanding(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleOpenLanding = useCallback(() => {
    setShowLanding(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh bg-[#080809] text-[#f5f5f7]">
        {/* Ultra-subtle drifting monochrome top ambient light */}
        <div
          className="pointer-events-none fixed top-0 left-1/2 w-[780px] max-w-[140vw] h-[280px] z-0 ambient-top-glow"
          aria-hidden="true"
        />

        {/* Scalable Page Shell (iOS-style depth recession when any sheet opens; omit will-change when idle so sticky works) */}
        <motion.div
          initial={false}
          animate={
            anySheetOpen
              ? { scale: 0.968, y: 6, opacity: 0.68 }
              : { scale: 1, y: 0, opacity: 1 }
          }
          transition={SPRING_SHEET}
          className={`relative z-10 min-h-dvh flex flex-col origin-top ${
            anySheetOpen ? 'will-change-transform' : ''
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {showLanding ? (
              <motion.div
                key="view-landing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE_OUT_EXPO } }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="min-h-dvh flex flex-col"
              >
                <LandingPage
                  t={t}
                  lang={preferences.language}
                  onChangeLanguage={(language) =>
                    handleUpdatePreferences({ ...preferences, language })
                  }
                  onCreateMailbox={() => openCreateModal('create')}
                  onLoginExisting={() => openCreateModal('login')}
                  onStartDemo={handleStartDemo}
                />
              </motion.div>
            ) : (
              <motion.div
                key="view-app"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE_OUT_EXPO } }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="min-h-dvh flex flex-col"
              >
          {/* Desktop Top Navigation Bar (Strict 3-Zone Contract) */}
          <header className="hidden lg:block sticky top-0 z-30 bg-[#080809]/85 backdrop-blur-md border-b border-white/[0.06]">
            <div className="max-w-[1160px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
              <motion.button
                type="button"
                whileHover={{ opacity: 0.85 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab('home')}
                className="text-lg font-extrabold tracking-tight text-[#f5f5f7] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.appName}
              </motion.button>

              <nav className="flex items-center gap-7 text-sm font-medium" aria-label="Navigasi utama">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className={`relative whitespace-nowrap shrink-0 transition-colors py-1.5 cursor-pointer ${
                    activeTab === 'home' ? 'text-[#f5f5f7]' : 'text-[#92929b] hover:text-[#f5f5f7]'
                  }`}
                >
                  {t.navHome}
                  {activeTab === 'home' && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#f5f5f7] rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('inbox')}
                  className={`relative whitespace-nowrap shrink-0 transition-colors py-1.5 inline-flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'inbox' ? 'text-[#f5f5f7]' : 'text-[#92929b] hover:text-[#f5f5f7]'
                  }`}
                >
                  <span>{t.navInbox}</span>
                  {account && unreadCount > 0 && (
                    <span className="text-xs tabular-nums text-[#e4b66a]">({unreadCount})</span>
                  )}
                  {activeTab === 'inbox' && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#f5f5f7] rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`relative whitespace-nowrap shrink-0 transition-colors py-1.5 cursor-pointer ${
                    activeTab === 'settings'
                      ? 'text-[#f5f5f7]'
                      : 'text-[#92929b] hover:text-[#f5f5f7]'
                  }`}
                >
                  {t.navSettings}
                  {activeTab === 'settings' && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#f5f5f7] rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </nav>

              <div className="flex items-center gap-3 shrink-0">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => openCreateModal('create')}
                  className="btn-sheen min-h-[40px] px-4 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.createEmailNew}
                </motion.button>
              </div>
            </div>
          </header>

          {/* Main Content Container */}
          <main className="flex-1 w-full max-w-[1160px] mx-auto px-[18px] sm:px-6 pt-5 pb-28 lg:py-8">
            <AnimatePresence mode="wait" initial={false}>
              {/* HOME / DASHBOARD VIEW */}
              {activeTab === 'home' && (
                <motion.div
                  key="tab-home"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.1, ease: EASE_OUT_EXPO } }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start"
                >
                  {/* Left Column (Mobile full-width flow matching video proportions) */}
                  <div className="lg:col-span-5 space-y-3.5">
                    {/* Hero Header Card / Active Mailbox Zone (mirrors video "Today / Push / Start Workout" hierarchy) */}
                    <section className="space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#92929b]">
                            {isDemo ? `${t.temporaryInbox} · ${t.demoModeLabel}` : t.temporaryInbox}
                          </div>
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                              key={account?.address ?? 'empty'}
                              initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
                              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                              transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                            >
                              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#f5f5f7] mt-1 truncate">
                                {account ? localPart : t.appName}
                              </h1>
                              <p className="text-xs font-mono text-[#92929b] mt-1 truncate">
                                {domainPart}
                              </p>
                            </motion.div>
                          </AnimatePresence>
                        </div>

                        {account && (
                          <motion.button
                            type="button"
                            onClick={() => {
                              setHeroRefreshSpin((prev) => prev + 360);
                              void loadInboxAndAccount(session!, page, false);
                            }}
                            disabled={inboxLoading}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.92 }}
                            transition={SPRING_SNAPPY}
                            aria-label={t.refreshInbox}
                            className="min-h-[44px] min-w-[44px] rounded-full bg-[#121214] border border-white/[0.08] flex items-center justify-center text-[#d7d7dc] hover:bg-[#19191d] hover:border-white/[0.16] transition-colors shrink-0 cursor-pointer"
                          >
                            <motion.span
                              animate={{ rotate: heroRefreshSpin }}
                              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                              className="inline-flex"
                            >
                              <RefreshCw className={`w-4 h-4 ${inboxLoading ? 'animate-spin' : ''}`} />
                            </motion.span>
                          </motion.button>
                        )}
                      </div>

                      {/* Primary Pill CTA matching bright "Start Workout" button in reference video */}
                      {account ? (
                        <div className="space-y-2.5">
                          <motion.button
                            type="button"
                            onClick={handleCopyAddress}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.975 }}
                            transition={SPRING_SNAPPY}
                            className="btn-sheen w-full min-h-[50px] px-5 rounded-full bg-[#f5f5f7] hover:bg-white text-[#080809] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_8px_28px_rgba(245,245,247,0.12)] cursor-pointer"
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              {copiedAddress ? (
                                <motion.span
                                  key="hero-copied"
                                  initial={{ opacity: 0, scale: 0.7 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.7 }}
                                  transition={SPRING_SNAPPY}
                                  className="inline-flex items-center gap-2"
                                >
                                  <Check className="w-4 h-4 text-emerald-700" />
                                  <span>{t.addressCopied}</span>
                                </motion.span>
                              ) : (
                                <motion.span
                                  key="hero-copy"
                                  initial={{ opacity: 0, scale: 0.85 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.85 }}
                                  transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                                  className="inline-flex items-center gap-2"
                                >
                                  <Copy className="w-4 h-4" />
                                  <span>{t.copyAddress}</span>
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.button>

                          <div className="grid grid-cols-2 gap-2.5">
                            <motion.button
                              type="button"
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.97 }}
                              transition={SPRING_SNAPPY}
                              onClick={() => openCreateModal('create')}
                              className="min-h-[44px] px-4 rounded-full bg-[#121214] hover:bg-[#19191d] border border-white/[0.08] hover:border-white/[0.15] text-xs font-semibold text-[#f5f5f7] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>{t.createEmailNew}</span>
                            </motion.button>
                            <motion.button
                              type="button"
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.97 }}
                              transition={SPRING_SNAPPY}
                              onClick={() => openCreateModal('login')}
                              className="min-h-[44px] px-4 rounded-full bg-[#121214] hover:bg-[#19191d] border border-white/[0.08] hover:border-white/[0.15] text-xs font-semibold text-[#d7d7dc] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <LogIn className="w-3.5 h-3.5" />
                              <span>{t.loginExisting}</span>
                            </motion.button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.975 }}
                            transition={SPRING_SNAPPY}
                            onClick={() => openCreateModal('create')}
                            className="btn-sheen w-full min-h-[50px] px-5 rounded-full bg-[#f5f5f7] hover:bg-white text-[#080809] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_8px_28px_rgba(245,245,247,0.12)] cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>{t.createEmailNew}</span>
                          </motion.button>
                          <motion.button
                            type="button"
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.97 }}
                            transition={SPRING_SNAPPY}
                            onClick={() => openCreateModal('login')}
                            className="w-full min-h-[44px] px-5 rounded-full bg-[#121214] hover:bg-[#19191d] border border-white/[0.08] hover:border-white/[0.15] text-xs font-semibold text-[#d7d7dc] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>{t.loginExisting}</span>
                          </motion.button>
                        </div>
                      )}
                    </section>

                    {/* 3-Column Bento Stat Cards + Quota Matrix + 2-Column Visual Cards */}
                    <DashboardStats
                      account={account}
                      messages={messages}
                      totalItems={totalItems}
                      realtimeStatus={realtimeStatus}
                      t={t}
                      lang={preferences.language}
                      onOpenInboxTab={() => setActiveTab('inbox')}
                    />
                  </div>

                  {/* Right Column on Desktop / Below Bento on Mobile: Live Inbox */}
                  <div className="lg:col-span-7">
                    <InboxList
                      hasMailbox={Boolean(account)}
                      messages={messages}
                      totalItems={totalItems}
                      page={page}
                      view={view}
                      loading={inboxLoading}
                      errorMessage={inboxError}
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      onRefresh={() => session && void loadInboxAndAccount(session, page, false)}
                      onPageChange={handlePageChange}
                      onSelectMessage={(msg) => void handleSelectMessage(msg)}
                      onCreateMailbox={() => openCreateModal('create')}
                      t={t}
                      lang={preferences.language}
                    />
                  </div>
                </motion.div>
              )}

              {/* FOCUSED INBOX VIEW */}
              {activeTab === 'inbox' && (
                <motion.div
                  key="tab-inbox"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.1, ease: EASE_OUT_EXPO } }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="max-w-3xl mx-auto space-y-4"
                >
                  {account && (
                    <SpotlightCard className="p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-[#92929b]">{t.activeAddressLabel}</div>
                        <div className="text-sm font-mono font-semibold text-[#f5f5f7] truncate mt-0.5">
                          {account.address}
                        </div>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={handleCopyAddress}
                        className="btn-sheen min-h-[40px] px-4 rounded-full bg-[#f5f5f7] hover:bg-white text-[#080809] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {copiedAddress ? (
                            <motion.span
                              key="inbox-copied"
                              initial={{ scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.5, opacity: 0 }}
                              transition={SPRING_SNAPPY}
                              className="inline-flex"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            </motion.span>
                          ) : (
                            <motion.span
                              key="inbox-copy"
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.7, opacity: 0 }}
                              transition={{ duration: 0.14 }}
                              className="inline-flex"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <span>{copiedAddress ? t.addressCopied : t.copyAddress}</span>
                      </motion.button>
                    </SpotlightCard>
                  )}

                  <InboxList
                    hasMailbox={Boolean(account)}
                    messages={messages}
                    totalItems={totalItems}
                    page={page}
                    view={view}
                    loading={inboxLoading}
                    errorMessage={inboxError}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onRefresh={() => session && void loadInboxAndAccount(session, page, false)}
                    onPageChange={handlePageChange}
                    onSelectMessage={(msg) => void handleSelectMessage(msg)}
                    onCreateMailbox={() => openCreateModal('create')}
                    t={t}
                    lang={preferences.language}
                  />
                </motion.div>
              )}

              {/* SETTINGS & ATTRIBUTION VIEW */}
              {activeTab === 'settings' && (
                <motion.div
                  key="tab-settings"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.1, ease: EASE_OUT_EXPO } }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="max-w-2xl mx-auto"
                >
                  <SettingsView
                    account={account}
                    preferences={preferences}
                    onUpdatePreferences={handleUpdatePreferences}
                    onClearLocalSession={handleUserClearLocalSession}
                    onDeleteAccountPermanently={handleDeleteAccountPermanently}
                    onConfirmSheetChange={setDeleteConfirmSheetOpen}
                    onOpenLanding={handleOpenLanding}
                    t={t}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Visible Mail.tm Attribution Footer */}
          <footer className="hidden lg:block border-t border-white/[0.06] py-5">
            <div className="max-w-[1160px] mx-auto px-6 flex items-center justify-between text-xs text-[#92929b]">
              <span>
                {t.appName} · {t.temporaryInbox}
              </span>
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={handleOpenLanding}
                  className="hover:text-[#f5f5f7] transition-colors cursor-pointer"
                >
                  {t.viewLandingPage}
                </button>
                <a
                  href="https://mail.tm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#d7d7dc] hover:text-white font-medium transition-colors"
                >
                  {t.attributionLabel}
                </a>
                <a
                  href="https://docs.mail.tm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#f5f5f7] transition-colors"
                >
                  {t.docsLinkLabel}
                </a>
              </div>
            </div>
          </footer>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Mobile Floating Frosted Pill Bottom Navigation (outside scaled shell so fixed positioning stays intact) */}
        {!showLanding && (
        <div className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 pb-safe pointer-events-none">
          <motion.nav
            aria-label="Navigasi seluler"
            initial={false}
            animate={
              anySheetOpen
                ? { y: 28, opacity: 0, scale: 0.94 }
                : { y: 0, opacity: 1, scale: 1 }
            }
            transition={SPRING_SHEET}
            className={anySheetOpen ? 'pointer-events-none' : 'pointer-events-auto'}
          >
            <div className="h-14 px-1.5 max-w-[calc(100vw-24px)] rounded-full bg-[#19191d]/92 backdrop-blur-xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.65)] flex items-center gap-0.5 sm:gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                aria-label={t.navHome}
                className={`relative min-h-[44px] px-3 sm:px-4 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'home' ? 'text-[#080809]' : 'text-[#92929b] hover:text-[#f5f5f7]'
                }`}
              >
                {activeTab === 'home' && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-[#f5f5f7] shadow-[0_2px_12px_rgba(245,245,247,0.22)]"
                    aria-hidden="true"
                  />
                )}
                <Home className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="relative z-10">{t.navHome}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('inbox')}
                aria-label={t.navInbox}
                className={`relative min-h-[44px] px-3 sm:px-4 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'inbox' ? 'text-[#080809]' : 'text-[#92929b] hover:text-[#f5f5f7]'
                }`}
              >
                {activeTab === 'inbox' && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-[#f5f5f7] shadow-[0_2px_12px_rgba(245,245,247,0.22)]"
                    aria-hidden="true"
                  />
                )}
                <Inbox className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="relative z-10">{t.navInbox}</span>
                {account && unreadCount > 0 && (
                  <span
                    className={`relative z-10 text-[10px] sm:text-[11px] tabular-nums transition-colors ${
                      activeTab === 'inbox' ? 'text-[#080809]' : 'text-[#e4b66a]'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                aria-label={t.navSettings}
                className={`relative min-h-[44px] px-3 sm:px-4 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'settings'
                    ? 'text-[#080809]'
                    : 'text-[#92929b] hover:text-[#f5f5f7]'
                }`}
              >
                {activeTab === 'settings' && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-[#f5f5f7] shadow-[0_2px_12px_rgba(245,245,247,0.22)]"
                    aria-hidden="true"
                  />
                )}
                <Settings className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="relative z-10">{t.navSettings}</span>
              </button>
            </div>
          </motion.nav>
        </div>
        )}

        {/* Sleek Floating Feedback Toast (centered wrapper avoids transform conflict with Motion) */}
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] pointer-events-none pt-safe"
          aria-live="polite"
          aria-atomic="true"
        >
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                key={toastMessage}
                initial={{ opacity: 0, y: -14, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={SPRING_SNAPPY}
                className="px-4 py-2 rounded-full bg-[#1c1c21]/95 backdrop-blur-xl border border-white/14 shadow-[0_12px_36px_rgba(0,0,0,0.6)] text-xs font-medium text-[#f5f5f7] inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5 text-[#55c99a] shrink-0" aria-hidden="true" />
                <span>{toastMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Sheet: Create / Login Mailbox */}
        <CreateMailboxSheet
          open={createSheetOpen}
          initialMode={createSheetMode}
          onClose={handleCloseCreateSheet}
          domains={domains}
          domainsLoading={domainsLoading}
          domainsError={domainsError}
          onRefreshDomains={() => fetchDomains(true)}
          onCreateAccountAndLogin={handleCreateAccountAndLogin}
          onLoginExisting={handleLoginExisting}
          t={t}
        />

        {/* Bottom Sheet: Message Detail + Attachments + Raw Source */}
        <MessageDetailSheet
          open={Boolean(selectedMessageId)}
          onClose={handleCloseMessageDetail}
          message={messageDetail}
          loading={detailLoading}
          errorMessage={detailError}
          markReadFailed={markReadFailed}
          onRetryMarkRead={(id) => void handleMarkAsRead(id)}
          onDeleteMessage={handleDeleteMessage}
          onDownloadMessage={handleDownloadMessage}
          onDownloadAttachment={handleDownloadAttachment}
          onFetchSource={handleFetchSource}
          defaultAllowRemoteImages={preferences.loadRemoteImagesByDefault}
          t={t}
          lang={preferences.language}
        />
      </div>
    </MotionConfig>
  );
}
