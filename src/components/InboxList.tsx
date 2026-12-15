import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  Paperclip,
  RefreshCw,
  Search,
  AlertCircle,
} from 'lucide-react';
import type { TranslationKeys } from '../i18n/translations';
import type { HydraView, Language, MailTmMessageSummary } from '../types/mailtm';
import { formatRelativeTime } from '../utils/formatters';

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

  return (
    <section
      aria-label={t.navInbox}
      className="rounded-[22px] bg-[#121214] border border-white/[0.07] overflow-hidden"
    >
      {/* Header & Controls */}
      <div className="p-4 sm:p-5 border-b border-white/[0.07] space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#f5f5f7]">{t.navInbox}</h2>
            <p className="text-xs text-[#92929b] mt-0.5 tabular-nums">
              {hasMailbox ? `${totalItems} ${t.statIncoming.toLowerCase()}` : t.temporaryInbox}
            </p>
          </div>
          {hasMailbox && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label={t.refreshInbox}
              className="min-h-[40px] px-3.5 rounded-full bg-[#19191d] hover:bg-[#232329] border border-white/10 text-xs font-medium text-[#f5f5f7] inline-flex items-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? t.refreshing : t.refreshInbox}</span>
            </button>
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
                className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-[#19191d] border border-white/[0.07] text-sm text-[#f5f5f7] placeholder:text-[#92929b] focus:outline-none focus:border-white/25"
              />
            </div>
            <p className="text-[11px] text-[#92929b] mt-1.5">{t.searchScopeNote}</p>
          </div>
        )}
      </div>

      {/* Error state */}
      {errorMessage && (
        <div
          role="alert"
          className="m-4 p-3.5 rounded-xl bg-[#ed7474]/10 border border-[#ed7474]/25 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-[#f5f5f7]">
            <AlertCircle className="w-4 h-4 text-[#ed7474] shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
          {hasMailbox && (
            <button
              type="button"
              onClick={onRefresh}
              className="text-xs font-semibold text-[#f5f5f7] underline shrink-0"
            >
              {t.retry}
            </button>
          )}
        </div>
      )}

      {/* No active mailbox empty state */}
      {!hasMailbox && (
        <div className="p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#19191d] border border-white/[0.07] flex items-center justify-center mx-auto mb-3 text-[#92929b]">
            <Inbox className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-[#f5f5f7]">{t.noMailboxTitle}</h3>
          <p className="text-xs text-[#92929b] max-w-xs mx-auto mt-1.5 leading-relaxed">
            {t.noMailboxDesc}
          </p>
          <button
            type="button"
            onClick={onCreateMailbox}
            className="mt-4 min-h-[44px] px-5 rounded-full bg-[#f5f5f7] text-[#080809] text-sm font-semibold hover:bg-white transition-colors"
          >
            {t.createEmailNew}
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {hasMailbox && loading && messages.length === 0 && (
        <div className="divide-y divide-white/[0.06]" aria-busy="true">
          {[1, 2, 3].map((row) => (
            <div key={row} className="p-4 sm:px-5 space-y-2 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-32 bg-white/10 rounded" />
                <div className="h-3 w-14 bg-white/10 rounded" />
              </div>
              <div className="h-4 w-3/4 bg-white/10 rounded" />
              <div className="h-3 w-1/2 bg-white/[0.06] rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty inbox state */}
      {hasMailbox && !loading && messages.length === 0 && !errorMessage && (
        <div className="p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#19191d] border border-white/[0.07] flex items-center justify-center mx-auto mb-3 text-[#92929b]">
            <Inbox className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-[#f5f5f7]">{t.inboxEmptyTitle}</h3>
          <p className="text-xs text-[#92929b] max-w-xs mx-auto mt-1.5 leading-relaxed">
            {t.inboxEmptyDesc}
          </p>
        </div>
      )}

      {/* Filtered empty state */}
      {hasMailbox && messages.length > 0 && filteredMessages.length === 0 && (
        <div className="p-6 text-center text-xs text-[#92929b]">{t.noSearchResults}</div>
      )}

      {/* Populated Message Rows */}
      {hasMailbox && filteredMessages.length > 0 && (
        <div className="divide-y divide-white/[0.06]" data-testid="inbox-message-list">
          {filteredMessages.map((msg) => {
            const senderDisplay = msg.from?.name?.trim() || msg.from?.address || '—';
            const subjectDisplay = msg.subject?.trim() || '(Tanpa subjek)';
            const isUnread = !msg.seen;

            return (
              <button
                key={msg.id}
                type="button"
                onClick={() => onSelectMessage(msg)}
                className="w-full text-left px-4 sm:px-5 py-3.5 min-h-[68px] hover:bg-white/[0.03] active:bg-white/[0.05] transition-colors flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-white"
              >
                {/* Unread visual indicator + accessible text in metadata */}
                <div className="shrink-0 w-2.5 flex justify-center" aria-hidden="true">
                  {isUnread && <span className="w-2 h-2 rounded-full bg-[#f5f5f7]" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`truncate ${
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
                    className={`text-sm mt-0.5 truncate ${
                      isUnread ? 'font-semibold text-[#f5f5f7]' : 'font-normal text-[#d7d7dc]'
                    }`}
                  >
                    {subjectDisplay}
                  </div>

                  <div className="flex items-center gap-2 mt-1 text-xs text-[#92929b]">
                    {isUnread && (
                      <>
                        <span className="text-[#f5f5f7] font-medium shrink-0">{t.labelUnread}</span>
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

                <ChevronRight className="w-4 h-4 text-[#92929b] shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {hasMailbox && (hasPrev || hasNext) && (
        <div className="px-4 sm:px-5 py-3 border-t border-white/[0.07] flex items-center justify-between text-xs text-[#92929b]">
          <button
            type="button"
            disabled={!hasPrev || loading}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="min-h-[36px] px-3 rounded-full bg-[#19191d] border border-white/[0.07] text-[#f5f5f7] disabled:opacity-40 inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{t.prevPage}</span>
          </button>

          <span className="tabular-nums">
            {t.pageLabel} {page}
          </span>

          <button
            type="button"
            disabled={!hasNext || loading}
            onClick={() => onPageChange(page + 1)}
            className="min-h-[36px] px-3 rounded-full bg-[#19191d] border border-white/[0.07] text-[#f5f5f7] disabled:opacity-40 inline-flex items-center gap-1"
          >
            <span>{t.nextPage}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
