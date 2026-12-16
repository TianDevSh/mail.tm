import React from 'react';
import { HardDrive, Inbox, MailCheck, Radio } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { TranslationKeys } from '../i18n/translations';
import type {
  Language,
  MailTmAccount,
  MailTmMessageSummary,
  RealtimeStatus,
} from '../types/mailtm';
import { computeSessionStats, formatBytes } from '../utils/formatters';
import {
  EASE_OUT_EXPO,
  SPRING_SOFT,
  buildSmoothSvgPath,
  cardFadeUp,
  cardStaggerContainer,
} from '../utils/motion';
import { AnimatedNumber } from './AnimatedNumber';
import { SpotlightCard } from './SpotlightCard';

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
  const activeCells =
    account && used > 0 ? Math.max(1, Math.round((stats.quotaPct / 100) * totalCells)) : 0;

  // Build smooth SVG sparkline points from real loaded messages on current page (chronological)
  const orderedMessages = [...messages].reverse();
  const maxSize = Math.max(1, ...orderedMessages.map((m) => m.size ?? 0));
  const sparkPoints =
    orderedMessages.length >= 2
      ? orderedMessages.map((m, idx) => {
          const x = (idx / (orderedMessages.length - 1)) * 180;
          const y = 42 - ((m.size ?? 0) / maxSize) * 32;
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

  const linePath = buildSmoothSvgPath(sparkPoints, 0.22);
  const areaPath = `${linePath} L 180 48 L 0 48 Z`;
  const lastPoint = sparkPoints[sparkPoints.length - 1];
  const sparkKey = `${account?.id ?? 'none'}-${orderedMessages.length}-${stats.totalLoadedSize}`;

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
    { key: 'read', label: t.barReadShort, value: stats.readOnPage, highlight: false },
    {
      key: 'unread',
      label: t.barUnreadShort,
      value: stats.unreadOnPage,
      highlight: stats.unreadOnPage > 0,
    },
    { key: 'file', label: t.barFileShort, value: stats.attachmentMessagesCount, highlight: false },
  ];

  return (
    <motion.div
      variants={cardStaggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-3"
    >
      {/* 3-Column Bento Stat Cards matching video reference */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <SpotlightCard
          variants={cardFadeUp}
          lift
          className="p-3 sm:p-4 flex flex-col justify-between min-h-[112px]"
        >
          <div className="flex items-center justify-between text-[#92929b]">
            <Inbox className="w-4 h-4" aria-hidden="true" />
            <span className="text-[11px] font-medium tabular-nums text-[#55c99a]">
              {account ? 'Live' : '—'}
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#f5f5f7]">
              <AnimatedNumber value={account ? totalItems : 0} />
            </div>
            <div className="text-[11px] sm:text-xs text-[#92929b] mt-0.5 truncate">
              {t.statIncoming}
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard
          variants={cardFadeUp}
          lift
          className="p-3 sm:p-4 flex flex-col justify-between min-h-[112px]"
        >
          <div className="flex items-center justify-between text-[#92929b]">
            <MailCheck className="w-4 h-4" aria-hidden="true" />
            <AnimatePresence mode="wait">
              {stats.unreadOnPage > 0 && (
                <motion.span
                  key={stats.unreadOnPage}
                  initial={{ opacity: 0, y: -4, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.85 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="text-[11px] font-medium tabular-nums text-[#e4b66a]"
                >
                  +{stats.unreadOnPage}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#f5f5f7]">
              <AnimatedNumber value={account ? stats.unreadOnPage : 0} />
            </div>
            <div className="text-[11px] sm:text-xs text-[#92929b] mt-0.5 truncate">
              {t.statUnread}
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard
          variants={cardFadeUp}
          lift
          className="p-3 sm:p-4 flex flex-col justify-between min-h-[112px]"
        >
          <div className="flex items-center justify-between text-[#92929b]">
            <HardDrive className="w-4 h-4" aria-hidden="true" />
            <span className="text-[11px] font-medium tabular-nums text-[#92929b]">
              <AnimatedNumber value={account ? stats.quotaPct : 0} format={(v) => `${Math.round(v)}%`} />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-base sm:text-2xl font-bold tracking-tight tabular-nums text-[#f5f5f7] whitespace-nowrap">
              <AnimatedNumber
                value={account ? used : 0}
                format={(v) => formatBytes(Math.max(0, v))}
              />
            </div>
            <div className="text-[11px] sm:text-xs text-[#92929b] mt-0.5 truncate">
              {account ? `${t.statQuotaOf} ${formatBytes(quota)}` : t.statQuotaUsed}
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Wide Quota & Realtime Telemetry Bento Card (matching "Last 30 days" visual card without fake history) */}
      <SpotlightCard variants={cardFadeUp} className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#f5f5f7]">{t.cardQuotaTitle}</h2>
            <p className="text-xs text-[#92929b] mt-0.5">{t.cardQuotaSubtitle}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#d7d7dc] tabular-nums shrink-0">
            <span className="relative inline-flex items-center justify-center" aria-hidden="true">
              {realtimeStatus === 'connected' && (
                <span className="live-sonar-ring absolute inset-0 rounded-full bg-[#55c99a]/50" />
              )}
              <Radio
                className={`relative w-3.5 h-3.5 ${
                  realtimeStatus === 'connected'
                    ? 'text-[#55c99a]'
                    : realtimeStatus === 'polling' || realtimeStatus === 'reconnecting'
                      ? 'text-[#e4b66a]'
                      : 'text-[#92929b]'
                }`}
              />
            </span>
            <span className="truncate max-w-[140px] sm:max-w-none">{statusLabel}</span>
          </div>
        </div>

        {/* 20-cell segmented quota meter with cascaded reveal */}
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
            const isNext = idx === activeCells && Boolean(account);
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.72 }}
                animate={{
                  opacity: isNext ? [0.55, 1, 0.55] : 1,
                  scale: 1,
                }}
                transition={
                  isNext
                    ? {
                        opacity: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
                        scale: { duration: 0.28, delay: 0.08 + idx * 0.015, ease: EASE_OUT_EXPO },
                      }
                    : {
                        duration: 0.3,
                        delay: 0.06 + idx * 0.014,
                        ease: EASE_OUT_EXPO,
                      }
                }
                whileHover={{ scale: 1.12, transition: { duration: 0.14 } }}
                className={`h-6 rounded-[7px] transition-colors duration-300 ${
                  filled
                    ? 'bg-[#e4e4e7] shadow-[0_0_12px_rgba(245,245,247,0.18)]'
                    : isNext
                      ? 'bg-[#19191d] border border-white/30'
                      : 'bg-[#1b1b1f] hover:bg-[#232329]'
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
            <motion.button
              type="button"
              onClick={onOpenInboxTab}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.96 }}
              className="text-[#f5f5f7] hover:underline font-medium whitespace-nowrap cursor-pointer"
            >
              {t.navInbox} →
            </motion.button>
          )}
        </div>
      </SpotlightCard>

      {/* 2-Column Visual Metric Cards (matching "Volume" & "This week" cards using real active-page data) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {/* Left: Active Page Message Sizes + Smooth Monochrome Bezier Area Curve */}
        <SpotlightCard
          variants={cardFadeUp}
          lift
          className="p-4 flex flex-col justify-between min-h-[164px]"
        >
          <div>
            <div className="text-xs font-medium text-[#92929b]">{t.cardSessionVolumeTitle}</div>
            <div className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-[#f5f5f7] mt-1">
              <AnimatedNumber
                value={account ? stats.totalLoadedSize : 0}
                format={(v) => formatBytes(Math.max(0, v))}
              />
            </div>
            <div className="text-[11px] text-[#92929b] mt-0.5">{t.cardSessionVolumeSub}</div>
          </div>

          <svg
            key={sparkKey}
            viewBox="0 0 180 48"
            className="w-full h-12 mt-3 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="kilatVolumeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f5f5f7" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#f5f5f7" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <motion.path
              d={areaPath}
              fill="url(#kilatVolumeGrad)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT_EXPO }}
            />
            <motion.path
              d={linePath}
              fill="none"
              stroke="#e4e4e7"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.1, ease: EASE_OUT_EXPO }}
            />
            {account && orderedMessages.length > 0 && lastPoint && (
              <motion.circle
                cx={lastPoint.x}
                cy={lastPoint.y}
                r="3"
                fill="#f5f5f7"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.72, duration: 0.25, ease: EASE_OUT_EXPO }}
              />
            )}
          </svg>
        </SpotlightCard>

        {/* Right: Active Page Read/Unread/Attachment Breakdown Bars (GPU-composited scaleY) */}
        <SpotlightCard
          variants={cardFadeUp}
          lift
          className="p-4 flex flex-col justify-between min-h-[164px]"
        >
          <div>
            <div className="text-xs font-medium text-[#92929b]">{t.cardInboxBreakdownTitle}</div>
            <div className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-[#f5f5f7] mt-1">
              <AnimatedNumber value={account ? stats.loadedCount : 0} />
            </div>
            <div className="text-[11px] text-[#92929b] mt-0.5">{t.cardInboxBreakdownSub}</div>
          </div>

          <div className="grid grid-cols-3 gap-2 items-end h-16 mt-3">
            {bars.map((bar, idx) => {
              const heightRatio =
                account && stats.loadedCount > 0 && bar.value > 0
                  ? Math.max(0.28, bar.value / barMax)
                  : 0.14;
              return (
                <div key={bar.key} className="flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[10px] tabular-nums text-[#d7d7dc]">
                    <AnimatedNumber value={account ? bar.value : 0} />
                  </span>
                  <div className="w-full h-9 flex items-end overflow-hidden rounded-t-[6px]">
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: heightRatio }}
                      transition={{ ...SPRING_SOFT, delay: 0.08 + idx * 0.06 }}
                      style={{ transformOrigin: 'bottom' }}
                      className={`w-full h-full rounded-t-[6px] transition-colors duration-300 ${
                        bar.highlight ? 'bg-[#f5f5f7]' : 'bg-[#2e2e36]'
                      }`}
                    />
                  </div>
                  <span className="text-[10px] text-[#92929b] truncate max-w-full">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </SpotlightCard>
      </div>
    </motion.div>
  );
}
