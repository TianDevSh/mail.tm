import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  Paperclip,
  RefreshCw,
  Search,
  AlertCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { TranslationKeys } from '../i18n/translations';
import type { HydraView, Language, MailTmMessageSummary } from '../types/mailtm';
import { formatRelativeTime } from '../utils/formatters';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../utils/motion';
import { AnimatedNumber } from './AnimatedNumber';
import { SpotlightCard } from './SpotlightCard';

type InboxListProps = {
  hasMailbox: boolean;
  messages: MailTmMessageSummary[];
  totalItems: number;
  page: number;
  view: HydraView;
  loading: boolean;
  errorMessage: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  onPageChange: (nextPage: number) => void;
  onSelectMessage: (message: MailTmMessageSummary) => void;
  onCreateMailbox: () => void;
  t: TranslationKeys;
  lang: Language;
};

export function InboxList({
  hasMailbox,
  messages,
  totalItems,
  page,
  view,
  loading,
  errorMessage,
  searchQuery,
  onSearchChange,
  onRefresh,
  onPageChange,
  onSelectMessage,
  onCreateMailbox,
  t,
  lang,
}: InboxListProps) {
  const [refreshSpin, setRefreshSpin] = useState(0);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredMessages = trimmedQuery
    ? messages.filter((m) => {
        const sender = `${m.from?.name ?? ''} ${m.from?.address ?? ''}`.toLowerCase();
        const subj = (m.subject ?? '').toLowerCase();
        const intro = (m.intro ?? '').toLowerCase();
        return (
          sender.includes(trimmedQuery) ||
          subj.includes(trimmedQuery) ||
          intro.includes(trimmedQuery)
        );
      })
    : messages;

  const hasPrev = Boolean(view['hydra:previous']) || page > 1;
  const hasNext = Boolean(view['hydra:next']) || page * 30 < totalItems;

  const handleRefreshClick = () => {
    setRefreshSpin((prev) => prev + 360);
    onRefresh();
  };

  return (
    <section aria-label={t.navInbox}>
      <SpotlightCard
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
        className="overflow-hidden"
      >
        {/* Header & Controls */}
        <div className="p-4 sm:p-5 border-b border-white/[0.07] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#f5f5f7]">{t.navInbox}</h2>
              <p className="text-xs text-[#92929b] mt-0.5 tabular-nums">
                {hasMailbox ? (
                  <>
                    <AnimatedNumber value={totalItems} /> {t.statIncoming.toLowerCase()}
                  </>
                ) : (
                  t.temporaryInbox
                )}
              </p>
            </div>
            {hasMailbox && (
              <motion.button
                type="button"
                onClick={handleRefreshClick}
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                aria-label={t.refreshInbox}
                className="min-h-[40px] px-3.5 rounded-full bg-[#19191d] hover:bg-[#232329] border border-white/10 text-xs font-medium text-[#f5f5f7] inline-flex items-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <motion.span
                  animate={{ rotate: refreshSpin }}
                  transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                  className="inline-flex"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </motion.span>
                <span>{loading ? t.refreshing : t.refreshInbox}</span>
              </motion.button>
            )}
          </div>

          {hasMailbox && (
            <div>
              <label htmlFor="inbox-local-search" className="sr-only">
                {t.searchPlaceholder}
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#92929b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="inbox-local-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-[#19191d] border border-white/[0.07] text-sm text-[#f5f5f7] placeholder:text-[#92929b] transition-colors duration-200 focus:outline-none focus:border-white/25 focus:bg-[#1f1f24]"
                />
              </div>
              <p className="text-[11px] text-[#92929b] mt-1.5">{t.searchScopeNote}</p>
            </div>
          )}
        </div>

        {/* Error state */}
        <AnimatePresence initial={false}>
          {errorMessage && (
            <motion.div
              key="inbox-error"
              role="alert"
              initial={{ opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.985 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="m-4 p-3.5 rounded-xl bg-[#ed7474]/10 border border-[#ed7474]/25 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-xs text-[#f5f5f7]">
                <AlertCircle className="w-4 h-4 text-[#ed7474] shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              {hasMailbox && (
                <button
                  type="button"
                  onClick={handleRefreshClick}
                  className="text-xs font-semibold text-[#f5f5f7] underline shrink-0 cursor-pointer"
                >
                  {t.retry}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* No active mailbox empty state */}
        {!hasMailbox && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
            className="p-8 text-center"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-12 h-12 rounded-2xl bg-[#19191d] border border-white/[0.07] flex items-center justify-center mx-auto mb-3 text-[#92929b]"
            >
              <Inbox className="w-5 h-5" />
            </motion.div>
            <h3 className="text-sm font-semibold text-[#f5f5f7]">{t.noMailboxTitle}</h3>
            <p className="text-xs text-[#92929b] max-w-xs mx-auto mt-1.5 leading-relaxed">
              {t.noMailboxDesc}
            </p>
            <motion.button
              type="button"
              onClick={onCreateMailbox}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="btn-sheen mt-4 min-h-[44px] px-5 rounded-full bg-[#f5f5f7] text-[#080809] text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
            >
              {t.createEmailNew}
            </motion.button>
          </motion.div>
        )}

        {/* Loading skeleton */}
        {hasMailbox && loading && messages.length === 0 && (
          <div className="divide-y divide-white/[0.06]" aria-busy="true">
            {[0, 1, 2].map((row) => (
              <motion.div
                key={row}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: row * 0.06 }}
                className="p-4 sm:px-5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="h-3.5 w-32 bg-white/[0.08] rounded-md skeleton-shimmer" />
                  <div className="h-3 w-14 bg-white/[0.08] rounded-md skeleton-shimmer" />
                </div>
                <div className="h-4 w-3/4 bg-white/[0.08] rounded-md skeleton-shimmer" />
                <div className="h-3 w-1/2 bg-white/[0.05] rounded-md skeleton-shimmer" />
              </motion.div>
            ))}
          </div>
        )}

        {/* Empty inbox state */}
        {hasMailbox && !loading && messages.length === 0 && !errorMessage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="p-8 text-center"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-12 h-12 rounded-2xl bg-[#19191d] border border-white/[0.07] flex items-center justify-center mx-auto mb-3 text-[#92929b]"
            >
              <Inbox className="w-5 h-5" />
            </motion.div>
            <h3 className="text-sm font-semibold text-[#f5f5f7]">{t.inboxEmptyTitle}</h3>
            <p className="text-xs text-[#92929b] max-w-xs mx-auto mt-1.5 leading-relaxed">
              {t.inboxEmptyDesc}
            </p>
          </motion.div>
        )}

        {/* Filtered empty state */}
        {hasMailbox && messages.length > 0 && filteredMessages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="p-6 text-center text-xs text-[#92929b]"
          >
            {t.noSearchResults}
          </motion.div>
        )}

        {/* Populated Message Rows */}
        {hasMailbox && filteredMessages.length > 0 && (
          <div className="divide-y divide-white/[0.06] relative" data-testid="inbox-message-list">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredMessages.map((msg, idx) => {
                const senderDisplay = msg.from?.name?.trim() || msg.from?.address || '—';
                const subjectDisplay = msg.subject?.trim() || '(Tanpa subjek)';
                const isUnread = !msg.seen;

                return (
                  <motion.button
                    key={msg.id}
                    layout="position"
                    type="button"
                    onClick={() => onSelectMessage(msg)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      x: -20,
                      scale: 0.985,
                      transition: { duration: 0.2, ease: EASE_OUT_EXPO },
                    }}
                    transition={{
                      layout: SPRING_SNAPPY,
                      duration: 0.28,
                      delay: Math.min(idx * 0.035, 0.28),
                      ease: EASE_OUT_EXPO,
                    }}
                    whileTap={{ scale: 0.992 }}
                    className="group w-full text-left px-4 sm:px-5 py-3.5 min-h-[68px] hover:bg-white/[0.035] active:bg-white/[0.055] transition-colors flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
                  >
                    {/* Unread visual indicator + accessible text in metadata */}
                    <div className="shrink-0 w-2.5 flex justify-center" aria-hidden="true">
                      <AnimatePresence initial={false}>
                        {isUnread && (
                          <motion.span
                            key="unread-dot"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={SPRING_SNAPPY}
                            className="w-2 h-2 rounded-full bg-[#f5f5f7] shadow-[0_0_8px_rgba(245,245,247,0.45)]"
                          />
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`truncate transition-colors ${
                            isUnread ? 'font-semibold text-[#f5f5f7]' : 'font-medium text-[#d7d7dc]'
                          }`}
                        >
                          {senderDisplay}
                        </span>
                        <span className="text-[11px] text-[#92929b] tabular-nums whitespace-nowrap shrink-0">
                          {formatRelativeTime(msg.createdAt, lang)}
                        </span>
                      </div>

                      <div
                        className={`text-sm mt-0.5 truncate transition-colors ${
                          isUnread ? 'font-semibold text-[#f5f5f7]' : 'font-normal text-[#d7d7dc]'
                        }`}
                      >
                        {subjectDisplay}
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-xs text-[#92929b]">
                        {isUnread && (
                          <>
                            <span className="text-[#f5f5f7] font-medium shrink-0">
                              {t.labelUnread}
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        {msg.hasAttachments && (
                          <>
                            <span className="inline-flex items-center gap-1 text-[#d7d7dc] shrink-0">
                              <Paperclip className="w-3 h-3" aria-hidden="true" />
                              <span>{t.labelAttachment}</span>
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="truncate">{msg.intro || '—'}</span>
                      </div>
                    </div>

                    <ChevronRight
                      className="w-4 h-4 text-[#92929b] shrink-0 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#f5f5f7]"
                      aria-hidden="true"
                    />
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Pagination Footer */}
        {hasMailbox && (hasPrev || hasNext) && (
          <div className="px-4 sm:px-5 py-3 border-t border-white/[0.07] flex items-center justify-between text-xs text-[#92929b]">
            <motion.button
              type="button"
              disabled={!hasPrev || loading}
              whileTap={{ scale: 0.96 }}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              className="min-h-[36px] px-3 rounded-full bg-[#19191d] hover:bg-[#232329] border border-white/[0.07] text-[#f5f5f7] disabled:opacity-40 inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{t.prevPage}</span>
            </motion.button>

            <span className="tabular-nums">
              {t.pageLabel} {page}
            </span>

            <motion.button
              type="button"
              disabled={!hasNext || loading}
              whileTap={{ scale: 0.96 }}
              onClick={() => onPageChange(page + 1)}
              className="min-h-[36px] px-3 rounded-full bg-[#19191d] hover:bg-[#232329] border border-white/[0.07] text-[#f5f5f7] disabled:opacity-40 inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-default"
            >
              <span>{t.nextPage}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        )}
      </SpotlightCard>
    </section>
  );
}
