import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  Link2,
  LogOut,
  Paperclip,
  Radio,
  ShieldCheck,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { TranslationKeys } from '../i18n/translations';
import { generateRandomUsername } from '../utils/formatters';
import {
  buildSmoothSvgPath,
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
  SPRING_SOFT,
  SPRING_SWITCH,
} from '../utils/motion';
import { AnimatedNumber } from './AnimatedNumber';

type ScrollyStageVisualProps = {
  activeStep: number;
  t: TranslationKeys;
  compact?: boolean;
};

const SIGNAL_POINTS = [
  { x: 0, y: 42 },
  { x: 96, y: 18 },
  { x: 198, y: 46 },
  { x: 312, y: 14 },
  { x: 418, y: 36 },
  { x: 520, y: 26 },
];

function SceneCreate({ t }: { t: TranslationKeys }) {
  const [sampleUser, setSampleUser] = useState('nadiasenja');
  const [spin, setSpin] = useState(0);

  const handleShuffle = () => {
    setSpin((prev) => prev + 180);
    setSampleUser(generateRandomUsername());
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 text-xs text-[#92929b]">
        <span>{t.landing.sceneCreateDomain}</span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={handleShuffle}
          className="inline-flex items-center gap-1.5 text-[#f5f5f7] hover:underline cursor-pointer"
        >
          <motion.span
            animate={{ rotate: spin }}
            transition={SPRING_SNAPPY}
            className="inline-flex"
          >
            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
          </motion.span>
          <span>{t.landing.sceneCreateShuffle}</span>
        </motion.button>
      </div>

      <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.08] p-4 sm:p-5 space-y-4">
        <div className="space-y-1">
          <div className="text-[11px] text-[#92929b]">{t.activeAddressLabel}</div>
          <div className="flex items-baseline gap-0.5 font-mono text-base sm:text-xl font-semibold text-[#f5f5f7] overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={sampleUser}
                initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="truncate"
              >
                {sampleUser}
              </motion.span>
            </AnimatePresence>
            <span className="text-[#92929b] shrink-0">@kertas.example</span>
          </div>
        </div>

        <div className="border-t border-white/[0.06] pt-3.5 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-[#92929b]">{t.passwordLabel}</div>
            <div className="flex items-center gap-1.5 mt-1.5" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.08 + i * 0.025, ...SPRING_SNAPPY }}
                  className="w-1.5 h-1.5 rounded-full bg-[#d7d7dc]"
                />
              ))}
            </div>
          </div>
          <span className="text-xs font-medium text-[#55c99a] inline-flex items-center gap-1.5 shrink-0">
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.landing.sceneCreateReady}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 text-xs">
        <div className="py-3 px-3.5 rounded-xl bg-[#19191d] border border-white/[0.06]">
          <div className="text-[#92929b] text-[11px]">{t.statIncoming}</div>
          <div className="text-lg font-bold text-[#f5f5f7] tabular-nums mt-0.5">0</div>
        </div>
        <div className="py-3 px-3.5 rounded-xl bg-[#19191d] border border-white/[0.06]">
          <div className="text-[#92929b] text-[11px]">{t.statUnread}</div>
          <div className="text-lg font-bold text-[#f5f5f7] tabular-nums mt-0.5">0</div>
        </div>
        <div className="py-3 px-3.5 rounded-xl bg-[#19191d] border border-white/[0.06]">
          <div className="text-[#92929b] text-[11px]">{t.statQuotaUsed}</div>
          <div className="text-lg font-bold text-[#f5f5f7] tabular-nums mt-0.5">0%</div>
        </div>
      </div>
    </div>
  );
}

function SceneReceive({ t }: { t: TranslationKeys }) {
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    setArrived(false);
    const timer = window.setTimeout(() => setArrived(true), 420);
    return () => window.clearTimeout(timer);
  }, []);

  const linePath = useMemo(() => buildSmoothSvgPath(SIGNAL_POINTS, 0.24), []);
  const areaPath = useMemo(
    () => `${linePath} L ${SIGNAL_POINTS[SIGNAL_POINTS.length - 1].x} 58 L ${SIGNAL_POINTS[0].x} 58 Z`,
    [linePath]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="inline-flex items-center gap-2 text-[#55c99a] font-medium">
          <span className="relative inline-flex items-center justify-center">
            <span
              className="live-sonar-ring absolute inset-0 rounded-full border border-[#55c99a]/60"
              aria-hidden="true"
            />
            <Radio className="w-3.5 h-3.5 relative z-10" aria-hidden="true" />
          </span>
          <span>{t.landing.sceneReceiveChannel}</span>
        </span>
        <span className="text-[#92929b] tabular-nums">
          <AnimatedNumber value={arrived ? 3 : 2} /> {t.landing.sceneReceiveCountLabel}
        </span>
      </div>

      {/* Smooth cubic Bezier stream wave */}
      <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.07] px-4 pt-4 pb-2 overflow-hidden">
        <div className="relative w-full h-14">
          <svg
            viewBox="0 0 520 58"
            preserveAspectRatio="none"
            className="w-full h-full overflow-visible block"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="scrolly-signal-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#55c99a" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#55c99a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path
              d={areaPath}
              fill="url(#scrolly-signal-fill)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            />
            <motion.path
              d={linePath}
              fill="none"
              stroke="#55c99a"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
            />
          </svg>
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: arrived ? 1 : 0.4, opacity: 1 }}
            transition={SPRING_SNAPPY}
            className="pointer-events-none absolute -right-1 top-[44.8%] -translate-y-1/2 w-2 h-2 rounded-full bg-[#f5f5f7] shadow-[0_0_8px_rgba(85,201,154,0.8)]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Incoming stacked message rows */}
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {arrived && (
            <motion.div
              key="incoming-otp"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_SNAPPY}
              className="rounded-2xl bg-[#1b1b20] border border-white/[0.12] px-4 py-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#f5f5f7]">NusaPay Security</div>
                <div className="text-sm font-semibold text-[#f5f5f7] truncate mt-0.5">
                  Kode Verifikasi Masuk: 492-810
                </div>
                <div className="text-[11px] text-[#92929b] mt-0.5">
                  {t.landing.sceneReceiveIncoming}
                </div>
              </div>
              <span className="text-[11px] text-[#55c99a] font-medium whitespace-nowrap shrink-0">
                {t.labelUnread}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.06] px-4 py-3 opacity-80">
          <div className="flex items-center justify-between gap-2 text-xs text-[#d7d7dc]">
            <span className="font-medium truncate">Studio Karya Digital</span>
            <span className="text-[11px] text-[#92929b] tabular-nums shrink-0">18m</span>
          </div>
          <div className="text-xs text-[#92929b] truncate mt-0.5">
            Ringkasan Pesanan &amp; Bukti Pembayaran #SK-2026-88
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[#92929b]">{t.landing.sceneReceiveFallback}</p>
    </div>
  );
}

function SceneShield({ t }: { t: TranslationKeys }) {
  const [allowImages, setAllowImages] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="inline-flex items-center gap-1.5 text-[#f5f5f7] font-medium">
          <ShieldCheck className="w-4 h-4 text-[#55c99a]" aria-hidden="true" />
          <span>{t.landing.sceneShieldHeading}</span>
        </span>
        <span className="font-mono text-[11px] text-[#92929b]">sandbox=&quot;&quot;</span>
      </div>

      <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.07] divide-y divide-white/[0.06]">
        <div className="px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileCode2 className="w-4 h-4 text-[#92929b] shrink-0" aria-hidden="true" />
            <span className="text-xs text-[#e4e4e7] truncate">{t.landing.sceneShieldScript}</span>
          </div>
          <span className="font-mono text-[11px] text-[#ed7474] shrink-0">&lt;script&gt;</span>
        </div>

        <div className="px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {allowImages ? (
              <Eye className="w-4 h-4 text-[#e4b66a] shrink-0" aria-hidden="true" />
            ) : (
              <EyeOff className="w-4 h-4 text-[#55c99a] shrink-0" aria-hidden="true" />
            )}
            <span className="text-xs text-[#e4e4e7] truncate">
              {allowImages
                ? t.landing.sceneShieldPixelAllowed
                : t.landing.sceneShieldPixelBlocked}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={allowImages}
            aria-label={t.landing.sceneShieldToggle}
            onClick={() => setAllowImages((prev) => !prev)}
            className={`w-10 h-6 rounded-full p-0.5 transition-colors duration-200 shrink-0 cursor-pointer ${
              allowImages ? 'bg-[#e4b66a]' : 'bg-[#2a2a30]'
            }`}
          >
            <motion.span
              initial={false}
              animate={{ x: allowImages ? 16 : 0 }}
              transition={SPRING_SWITCH}
              className="block w-5 h-5 rounded-full bg-white"
            />
          </button>
        </div>

        <div className="px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link2 className="w-4 h-4 text-[#92929b] shrink-0" aria-hidden="true" />
            <span className="text-xs text-[#e4e4e7] truncate">{t.landing.sceneShieldLink}</span>
          </div>
          <span className="font-mono text-[11px] text-[#92929b] shrink-0">https://</span>
        </div>
      </div>

      <div className="rounded-xl bg-[#19191d] border border-white/[0.06] px-4 py-3 flex items-center justify-between gap-3 text-xs">
        <span className="font-mono text-[11px] text-[#d7d7dc] truncate">
          https://nusapay.example/verify-login
        </span>
        <span className="text-[#e4b66a] font-medium whitespace-nowrap shrink-0">
          {t.openExternalLink}
        </span>
      </div>
    </div>
  );
}

function SceneClean({ t }: { t: TranslationKeys }) {
  const [drained, setDrained] = useState(false);

  useEffect(() => {
    setDrained(false);
    const timer = window.setTimeout(() => setDrained(true), 460);
    return () => window.clearTimeout(timer);
  }, []);

  const filledCells = drained ? 0 : 8;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-[#f5f5f7] font-medium">{t.landing.sceneCleanHeading}</span>
        <span className="text-[#92929b] tabular-nums font-mono">
          <AnimatedNumber value={drained ? 0 : 180} /> KB
        </span>
      </div>

      {/* 20-cell quota matrix matching the real DashboardStats matrix */}
      <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.07] p-4 space-y-3">
        <div className="grid grid-cols-10 gap-1.5" aria-hidden="true">
          {Array.from({ length: 20 }).map((_, idx) => {
            const active = idx < filledCells;
            return (
              <motion.span
                key={idx}
                initial={false}
                animate={{
                  opacity: active ? 1 : 0.25,
                  scale: active ? 1 : 0.92,
                  backgroundColor: active ? '#f5f5f7' : '#26262c',
                }}
                transition={{
                  ...SPRING_SOFT,
                  delay: drained ? (7 - Math.min(idx, 7)) * 0.03 : 0,
                }}
                className="h-5 rounded-[5px] block"
              />
            );
          })}
        </div>
        <p className="text-[11px] text-[#92929b]">{t.landing.sceneCleanQuota}</p>
      </div>

      {/* Export + two clean exit actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-xl bg-[#19191d] border border-white/[0.07] p-3.5 flex items-start gap-2.5">
          <LogOut className="w-4 h-4 text-[#d7d7dc] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="font-semibold text-[#f5f5f7]">{t.clearLocalSession}</div>
            <div className="text-[11px] text-[#92929b] mt-0.5 leading-snug">
              {t.landing.sceneCleanLocal}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#ed7474]/10 border border-[#ed7474]/25 p-3.5 flex items-start gap-2.5">
          <Trash2 className="w-4 h-4 text-[#ed7474] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="font-semibold text-[#ed7474]">{t.deleteAccountBtn}</div>
            <div className="text-[11px] text-[#92929b] mt-0.5 leading-snug">
              {t.landing.sceneCleanPermanent}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 text-[11px] text-[#92929b]">
        <span className="inline-flex items-center gap-1.5 text-[#d7d7dc]">
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>message.eml</span>
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5 text-[#d7d7dc]">
          <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
          <span>invoice-SK-2026-88.pdf</span>
        </span>
      </div>
    </div>
  );
}

export function ScrollyStageVisual({
  activeStep,
  t,
  compact = false,
}: ScrollyStageVisualProps) {
  const safeStep = Math.max(0, Math.min(3, activeStep));
  const stepMeta = t.landing.steps[safeStep];

  return (
    <div
      className={`relative rounded-[26px] bg-[#121214] border border-white/[0.08] overflow-hidden flex flex-col justify-between ${
        compact ? 'p-5 min-h-[300px]' : 'p-7 min-h-[460px]'
      }`}
      data-testid="scrolly-stage-visual"
      data-active-step={safeStep}
    >
      {/* Subtle top edge specular highlight */}
      <div
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        aria-hidden="true"
      />

      {/* Quiet stage header */}
      <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/[0.06]">
        <span className="text-xs font-medium text-[#d7d7dc] truncate">
          {stepMeta.index}. {stepMeta.title}
        </span>
        <span className="font-mono text-xs text-[#92929b] tabular-nums shrink-0">
          {stepMeta.index} / 04
        </span>
      </div>

      {/* Animated scene body */}
      <div className="flex-1 flex flex-col justify-center py-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={safeStep}
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985, transition: { duration: 0.16, ease: EASE_OUT_EXPO } }}
            transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
          >
            {safeStep === 0 && <SceneCreate t={t} />}
            {safeStep === 1 && <SceneReceive t={t} />}
            {safeStep === 2 && <SceneShield t={t} />}
            {safeStep === 3 && <SceneClean t={t} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Quiet bottom chapter caption */}
      <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-4">
        <p className="text-xs text-[#92929b] truncate">{stepMeta.detail}</p>
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx === safeStep ? 'w-6 bg-[#f5f5f7]' : 'w-2 bg-white/15'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
