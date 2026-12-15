import React from 'react';
import { HardDrive, Inbox, MailCheck, Radio } from 'lucide-react';
import type { TranslationKeys } from '../i18n/translations';
import type {
  Language,
  MailTmAccount,
  MailTmMessageSummary,
  RealtimeStatus,
} from '../types/mailtm';
import { computeSessionStats, formatBytes } from '../utils/formatters';

type DashboardStatsProps = {
  account: MailTmAccount | null;
  messages: MailTmMessageSummary[];
  totalItems: number;
  realtimeStatus: RealtimeStatus;
  t: TranslationKeys;
  lang: Language;
  onOpenInboxTab?: () => void;
};

export function DashboardStats({
  account,
  messages,
  totalItems,
  realtimeStatus,
  t,
  onOpenInboxTab,
}: DashboardStatsProps) {
  const quota = account?.quota ?? 40_000_000;
  const used = account?.used ?? 0;
  const stats = computeSessionStats(messages, quota, used);

  // 20 segmented cells representing actual used/quota percentage
  const totalCells = 20;
  const activeCells = account && used > 0 ? Math.max(1, Math.round((stats.quotaPct / 100) * totalCells)) : 0;

  // Build smooth SVG sparkline points from real loaded messages on current page (chronological)
  const orderedMessages = [...messages].reverse();
  const maxSize = Math.max(1, ...orderedMessages.map((m) => m.size ?? 0));
  const sparkPoints =
    orderedMessages.length >= 2
      ? orderedMessages.map((m, idx) => {
          const x = (idx / (orderedMessages.length - 1)) * 180;
          const y = 44 - ((m.size ?? 0) / maxSize) * 34;
          return { x, y };
        })
      : orderedMessages.length === 1
        ? [
            { x: 0, y: 26 },
            { x: 180, y: 26 },
          ]
        : [
            { x: 0, y: 42 },
            { x: 90, y: 42 },
            { x: 180, y: 42 },
          ];

  const linePath = sparkPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L 180 48 L 0 48 Z`;

  const statusLabel =
    realtimeStatus === 'connected'
      ? t.statusSseConnected
      : realtimeStatus === 'connecting'
        ? t.statusSseConnecting
        : realtimeStatus === 'reconnecting'
          ? t.statusSseReconnecting
          : realtimeStatus === 'polling'
            ? t.statusPollingFallback
            : t.statusDisconnected;

  const barMax = Math.max(1, stats.loadedCount);
  const bars = [
    { label: t.labelRead, value: stats.readOnPage, highlight: false },
    { label: t.labelUnread, value: stats.unreadOnPage, highlight: stats.unreadOnPage > 0 },
    { label: t.labelAttachments, value: stats.attachmentMessagesCount, highlight: false },
  ];

  return (
    <div className="space-y-3">
      {/* 3-Column Bento Stat Cards matching video reference */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-3 sm:p-4 flex flex-col justify-between min-h-[112px]">
          <div className="flex items-center justify-between text-[#92929b]">
            <Inbox className="w-4 h-4" aria-hidden="true" />
            <span className="text-[11px] font-medium tabular-nums text-[#55c99a]">
              {account ? 'Live' : '—'}
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#f5f5f7]">
              {account ? totalItems : 0}
            </div>
            <div className="text-[11px] sm:text-xs text-[#92929b] mt-0.5 truncate">{t.statIncoming}</div>
          </div>
        </div>

        <div className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-3 sm:p-4 flex flex-col justify-between min-h-[112px]">
          <div className="flex items-center justify-between text-[#92929b]">
            <MailCheck className="w-4 h-4" aria-hidden="true" />
            {stats.unreadOnPage > 0 && (
              <span className="text-[11px] font-medium tabular-nums text-[#e4b66a]">
                +{stats.unreadOnPage}
              </span>
            )}
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#f5f5f7]">
              {account ? stats.unreadOnPage : 0}
            </div>
            <div className="text-[11px] sm:text-xs text-[#92929b] mt-0.5 truncate">{t.statUnread}</div>
          </div>
        </div>

        <div className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-3 sm:p-4 flex flex-col justify-between min-h-[112px]">
          <div className="flex items-center justify-between text-[#92929b]">
            <HardDrive className="w-4 h-4" aria-hidden="true" />
            <span className="text-[11px] font-medium tabular-nums text-[#92929b]">
              {account ? `${stats.quotaPct}%` : '0%'}
            </span>
          </div>
          <div className="mt-3">
            <div className="text-base sm:text-2xl font-bold tracking-tight tabular-nums text-[#f5f5f7] whitespace-nowrap">
              {account ? formatBytes(used) : '0 B'}
            </div>
            <div className="text-[11px] sm:text-xs text-[#92929b] mt-0.5 truncate">
              {account ? `${t.statQuotaOf} ${formatBytes(quota)}` : t.statQuotaUsed}
            </div>
          </div>
        </div>
      </div>

      {/* Wide Quota & Realtime Telemetry Bento Card (matching "Last 30 days" visual card without fake history) */}
      <div className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#f5f5f7]">{t.cardQuotaTitle}</h2>
            <p className="text-xs text-[#92929b] mt-0.5">{t.cardQuotaSubtitle}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#d7d7dc] tabular-nums shrink-0">
            <Radio
              className={`w-3.5 h-3.5 ${
                realtimeStatus === 'connected'
                  ? 'text-[#55c99a]'
                  : realtimeStatus === 'polling' || realtimeStatus === 'reconnecting'
                    ? 'text-[#e4b66a]'
                    : 'text-[#92929b]'
              }`}
              aria-hidden="true"
            />
            <span>{statusLabel}</span>
          </div>
        </div>

        {/* 20-cell segmented quota meter */}
        <div
          className="mt-4 grid grid-cols-10 gap-1.5"
          role="progressbar"
          aria-label={t.statQuotaUsed}
          aria-valuenow={stats.quotaPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {Array.from({ length: totalCells }).map((_, idx) => {
            const filled = idx < activeCells;
            return (
              <div
                key={idx}
                className={`h-6 rounded-[7px] transition-colors ${
                  filled
                    ? 'bg-[#e4e4e7]'
                    : idx === activeCells && account
                      ? 'bg-[#19191d] border border-white/25'
                      : 'bg-[#1b1b1f]'
                }`}
              />
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[#92929b] tabular-nums">
          <span>
            {account ? `${formatBytes(used)} ${t.statQuotaOf} ${formatBytes(quota)}` : t.statusDisconnected}
          </span>
          {onOpenInboxTab && account && (
            <button
              type="button"
              onClick={onOpenInboxTab}
              className="text-[#f5f5f7] hover:underline font-medium whitespace-nowrap"
            >
              {t.navInbox} →
            </button>
          )}
        </div>
      </div>

      {/* 2-Column Visual Metric Cards (matching "Volume" & "This week" cards using real active-page data) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {/* Left: Active Page Message Sizes + Monochrome Area Curve */}
        <div className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-4 flex flex-col justify-between min-h-[164px]">
          <div>
            <div className="text-xs font-medium text-[#92929b]">{t.cardSessionVolumeTitle}</div>
            <div className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-[#f5f5f7] mt-1">
              {account ? formatBytes(stats.totalLoadedSize) : '0 B'}
            </div>
            <div className="text-[11px] text-[#92929b] mt-0.5">{t.cardSessionVolumeSub}</div>
          </div>

          <svg
            viewBox="0 0 180 48"
            className="w-full h-12 mt-3 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="kilatVolumeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d7d7dc" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#d7d7dc" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#kilatVolumeGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="#d7d7dc"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Right: Active Page Read/Unread/Attachment Breakdown Bars */}
        <div className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-4 flex flex-col justify-between min-h-[164px]">
          <div>
            <div className="text-xs font-medium text-[#92929b]">{t.cardInboxBreakdownTitle}</div>
            <div className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-[#f5f5f7] mt-1">
              {account ? stats.loadedCount : 0}
            </div>
            <div className="text-[11px] text-[#92929b] mt-0.5">{t.cardInboxBreakdownSub}</div>
          </div>

          <div className="grid grid-cols-3 gap-2 items-end h-16 mt-3">
            {bars.map((bar) => {
              const heightPct =
                account && stats.loadedCount > 0 && bar.value > 0
                  ? Math.max(26, Math.round((bar.value / barMax) * 100))
                  : 14;
              return (
                <div key={bar.label} className="flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[10px] tabular-nums text-[#d7d7dc]">
                    {account ? bar.value : 0}
                  </span>
                  <div className="w-full h-9 flex items-end">
                    <div
                      className={`w-full rounded-t-[6px] transition-all ${
                        bar.highlight ? 'bg-[#f5f5f7]' : 'bg-[#2e2e36]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#92929b] truncate max-w-full">
                    {bar.label === t.labelRead
                      ? t.barReadShort
                      : bar.label === t.labelUnread
                        ? t.barUnreadShort
                        : t.barFileShort}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
