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
import { CreateMailboxSheet } from './components/CreateMailboxSheet';
import { DashboardStats } from './components/DashboardStats';
import { InboxList } from './components/InboxList';
import { MessageDetailSheet } from './components/MessageDetailSheet';
import { SettingsView } from './components/SettingsView';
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

type ActiveTab = 'home' | 'inbox' | 'settings';

function isDemoParamActive(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('demo') === '1';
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
  const isDemo = useMemo(() => isDemoParamActive(), []);
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences());
  const t = translations[preferences.language];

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

  // Sheets
  const [createSheetOpen, setCreateSheetOpen] = useState(false);
  const [createSheetMode, setCreateSheetMode] = useState<'create' | 'login'>('create');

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
    if (session.isDemo) {
      setDemoMessages((prev) => prev.filter((m) => m.id !== messageId));
      return;
    }

    await mailTmClient.deleteMessage(session.token, messageId);
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    setTotalItems((prev) => Math.max(0, prev - 1));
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

  return (
    <div className="min-h-dvh bg-[#080809] text-[#f5f5f7] flex flex-col">
      {/* Desktop Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="hidden lg:block sticky top-0 z-30 bg-[#080809]/85 backdrop-blur-md border-b border-white/[0.06]">
        <div className="max-w-[1160px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-lg font-extrabold tracking-tight text-[#f5f5f7] whitespace-nowrap shrink-0"
          >
            {t.appName}
          </button>

          <nav className="flex items-center gap-7 text-sm font-medium" aria-label="Navigasi utama">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 ${
                activeTab === 'home'
                  ? 'text-[#f5f5f7] border-b-2 border-[#f5f5f7]'
                  : 'text-[#92929b] hover:text-[#f5f5f7]'
              }`}
            >
              {t.navHome}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inbox')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 inline-flex items-center gap-1.5 ${
                activeTab === 'inbox'
                  ? 'text-[#f5f5f7] border-b-2 border-[#f5f5f7]'
                  : 'text-[#92929b] hover:text-[#f5f5f7]'
              }`}
            >
              <span>{t.navInbox}</span>
              {account && unreadCount > 0 && (
                <span className="text-xs tabular-nums text-[#e4b66a]">({unreadCount})</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 ${
                activeTab === 'settings'
                  ? 'text-[#f5f5f7] border-b-2 border-[#f5f5f7]'
                  : 'text-[#92929b] hover:text-[#f5f5f7]'
              }`}
            >
              {t.navSettings}
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openCreateModal('create')}
              className="min-h-[40px] px-4 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.createEmailNew}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-[18px] sm:px-6 pt-5 pb-28 lg:py-8">
        {/* HOME / DASHBOARD VIEW */}
        {activeTab === 'home' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Left Column (Mobile full-width flow matching video proportions) */}
            <div className="lg:col-span-5 space-y-3.5">
              {/* Hero Header Card / Active Mailbox Zone (mirrors video "Today / Push / Start Workout" hierarchy) */}
              <section className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#92929b]">
                      {isDemo ? `${t.temporaryInbox} · ${t.demoModeLabel}` : t.temporaryInbox}
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#f5f5f7] mt-1 truncate">
                      {account ? localPart : t.appName}
                    </h1>
                    <p className="text-xs font-mono text-[#92929b] mt-1 truncate">{domainPart}</p>
                  </div>

                  {account && (
                    <button
                      type="button"
                      onClick={() => void loadInboxAndAccount(session!, page, false)}
                      disabled={inboxLoading}
                      aria-label={t.refreshInbox}
                      className="min-h-[44px] min-w-[44px] rounded-full bg-[#121214] border border-white/[0.08] flex items-center justify-center text-[#d7d7dc] hover:bg-[#19191d] shrink-0"
                    >
                      <RefreshCw className={`w-4 h-4 ${inboxLoading ? 'animate-spin' : ''}`} />
                    </button>
                  )}
                </div>

                {/* Primary Pill CTA matching bright "Start Workout" button in reference video */}
                {account ? (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="w-full min-h-[50px] px-5 rounded-full bg-[#f5f5f7] hover:bg-white text-[#080809] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                    >
                      {copiedAddress ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-700" />
                          <span>{t.addressCopied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{t.copyAddress}</span>
                        </>
                      )}
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => openCreateModal('create')}
                        className="min-h-[44px] px-4 rounded-full bg-[#121214] hover:bg-[#19191d] border border-white/[0.08] text-xs font-semibold text-[#f5f5f7] inline-flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.createEmailNew}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openCreateModal('login')}
                        className="min-h-[44px] px-4 rounded-full bg-[#121214] hover:bg-[#19191d] border border-white/[0.08] text-xs font-semibold text-[#d7d7dc] inline-flex items-center justify-center gap-1.5"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>{t.loginExisting}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => openCreateModal('create')}
                      className="w-full min-h-[50px] px-5 rounded-full bg-[#f5f5f7] hover:bg-white text-[#080809] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.createEmailNew}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateModal('login')}
                      className="w-full min-h-[44px] px-5 rounded-full bg-[#121214] hover:bg-[#19191d] border border-white/[0.08] text-xs font-semibold text-[#d7d7dc] inline-flex items-center justify-center gap-2"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{t.loginExisting}</span>
                    </button>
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
          </div>
        )}

        {/* FOCUSED INBOX VIEW */}
        {activeTab === 'inbox' && (
          <div className="max-w-3xl mx-auto space-y-4">
            {account && (
              <div className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-[#92929b]">{t.activeAddressLabel}</div>
                  <div className="text-sm font-mono font-semibold text-[#f5f5f7] truncate mt-0.5">
                    {account.address}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="min-h-[40px] px-4 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  {copiedAddress ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAddress ? t.addressCopied : t.copyAddress}</span>
                </button>
              </div>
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
          </div>
        )}

        {/* SETTINGS & ATTRIBUTION VIEW */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto">
            <SettingsView
              account={account}
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              onClearLocalSession={handleClearLocalSession}
              onDeleteAccountPermanently={handleDeleteAccountPermanently}
              t={t}
            />
          </div>
        )}
      </main>

      {/* Visible Mail.tm Attribution Footer */}
      <footer className="hidden lg:block border-t border-white/[0.06] py-5">
        <div className="max-w-[1160px] mx-auto px-6 flex items-center justify-between text-xs text-[#92929b]">
          <span>{t.appName} · {t.temporaryInbox}</span>
          <div className="flex items-center gap-5">
            <a
              href="https://mail.tm/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#d7d7dc] hover:text-white font-medium"
            >
              {t.attributionLabel}
            </a>
            <a
              href="https://docs.mail.tm/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#f5f5f7]"
            >
              {t.docsLinkLabel}
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Frosted Pill Bottom Navigation (matching reference video bottom pill, <= 15% viewport cap) */}
      <nav
        aria-label="Navigasi seluler"
        className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 pb-safe"
      >
        <div className="h-14 px-1.5 rounded-full bg-[#19191d]/92 backdrop-blur-xl border border-white/10 shadow-2xl flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            aria-label={t.navHome}
            className={`min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'home'
                ? 'bg-[#f5f5f7] text-[#080809]'
                : 'text-[#92929b] hover:text-[#f5f5f7]'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>{t.navHome}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inbox')}
            aria-label={t.navInbox}
            className={`min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'inbox'
                ? 'bg-[#f5f5f7] text-[#080809]'
                : 'text-[#92929b] hover:text-[#f5f5f7]'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>{t.navInbox}</span>
            {account && unreadCount > 0 && (
              <span
                className={`text-[11px] tabular-nums ${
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
            className={`min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-[#f5f5f7] text-[#080809]'
                : 'text-[#92929b] hover:text-[#f5f5f7]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>{t.navSettings}</span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet: Create / Login Mailbox */}
      <CreateMailboxSheet
        open={createSheetOpen}
        initialMode={createSheetMode}
        onClose={() => setCreateSheetOpen(false)}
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
        onClose={() => {
          setSelectedMessageId(null);
          setMessageDetail(null);
          setDetailError(null);
        }}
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
  );
}
