import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Paperclip,
  Plus,
  Radio,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import type { TranslationKeys } from '../i18n/translations';
import type { Language } from '../types/mailtm';
import {
  buildSmoothSvgPath,
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
  SPRING_SOFT,
} from '../utils/motion';
import { computeActiveStep } from '../utils/scrolly';
import { ScrollyStageVisual } from './ScrollyStageVisual';
import { SpotlightCard } from './SpotlightCard';

type LandingPageProps = {
  t: TranslationKeys;
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  onCreateMailbox: () => void;
  onLoginExisting: () => void;
  onStartDemo: () => void;
};

const HERO_SPARK_POINTS = [
  { x: 0, y: 34 },
  { x: 84, y: 20 },
  { x: 174, y: 12 },
  { x: 268, y: 26 },
  { x: 350, y: 18 },
  { x: 420, y: 32 },
];

const RATE_SPARK_POINTS = [
  { x: 0, y: 38 },
  { x: 76, y: 24 },
  { x: 158, y: 30 },
  { x: 242, y: 12 },
  { x: 332, y: 22 },
  { x: 420, y: 10 },
];

const PREVIEW_ROWS = [
  {
    sender: 'NusaPay Security',
    subject: 'Kode Verifikasi Masuk Anda: 492-810',
    time: '3m',
    unread: true,
    attachment: false,
  },
  {
    sender: 'Studio Karya Digital',
    subject: 'Ringkasan Pesanan & Bukti Pembayaran #SK-2026-88',
    time: '18m',
    unread: true,
    attachment: true,
  },
  {
    sender: 'Buletin Komunitas Web',
    subject: 'Catatan Rilis Mingguan: Keamanan Browser & Sandboxing',
    time: '2j',
    unread: false,
    attachment: false,
  },
];

type ReaderPreviewTab = 'html' | 'text' | 'source';

export function LandingPage({
  t,
  lang,
  onChangeLanguage,
  onCreateMailbox,
  onLoginExisting,
  onStartDemo,
}: LandingPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  const [readerTab, setReaderTab] = useState<ReaderPreviewTab>('html');

  const heroRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Global top scroll progress hairline
  const { scrollYProgress: pageProgress } = useScroll();
  const smoothPageProgress = useSpring(pageProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  // Hero 3D tilt-to-flat preview monolith parallax
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const monolithRotateX = useTransform(heroProgress, [0, 0.55], prefersReducedMotion ? [0, 0] : [11, 0]);
  const monolithScale = useTransform(heroProgress, [0, 0.55], prefersReducedMotion ? [1, 1] : [0.955, 1]);
  const monolithY = useTransform(heroProgress, [0, 1], prefersReducedMotion ? [0, 0] : [18, -28]);

  // Pinned scrollytelling chapter tracking
  const { scrollYProgress: storyProgress } = useScroll({
    target: storyRef,
    offset: ['start center', 'end center'],
  });
  const smoothStoryProgress = useSpring(storyProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });
  const stageParallaxY = useTransform(storyProgress, [0, 1], prefersReducedMotion ? [0, 0] : [10, -10]);

  useMotionValueEvent(storyProgress, 'change', (latest) => {
    const next = computeActiveStep(latest, t.landing.steps.length);
    setActiveStep((prev) => (prev === next ? prev : next));
  });

  const heroSparkLine = useMemo(() => buildSmoothSvgPath(HERO_SPARK_POINTS, 0.22), []);
  const heroSparkArea = useMemo(
    () => `${heroSparkLine} L 420 46 L 0 46 Z`,
    [heroSparkLine]
  );
  const rateSparkLine = useMemo(() => buildSmoothSvgPath(RATE_SPARK_POINTS, 0.22), []);
  const rateSparkArea = useMemo(
    () => `${rateSparkLine} L 420 48 L 0 48 Z`,
    [rateSparkLine]
  );

  const scrollToStep = (idx: number) => {
    setActiveStep(idx);
    stepRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="relative min-h-dvh flex flex-col">
      {/* Sticky Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-[#080809]/82 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-[1160px] mx-auto px-[18px] sm:px-6 h-14 lg:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            className="text-lg font-extrabold tracking-tight text-[#f5f5f7] whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
          >
            {t.appName}
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#92929b]"
            aria-label="Navigasi halaman utama"
          >
            <a
              href="#cara-kerja"
              className="hover:text-[#f5f5f7] transition-colors whitespace-nowrap shrink-0"
            >
              {t.landing.navHow}
            </a>
            <a
              href="#keamanan"
              className="hover:text-[#f5f5f7] transition-colors whitespace-nowrap shrink-0"
            >
              {t.landing.navSecurity}
            </a>
            <a
              href="#batasan"
              className="hover:text-[#f5f5f7] transition-colors whitespace-nowrap shrink-0"
            >
              {t.landing.navLimits}
            </a>
            <a
              href="#mulai"
              className="hover:text-[#f5f5f7] transition-colors whitespace-nowrap shrink-0"
            >
              {t.landing.navStart}
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={onCreateMailbox}
              className="btn-sheen min-h-[38px] lg:min-h-[40px] px-4 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="sm:hidden">{t.landing.ctaShort}</span>
              <span className="hidden sm:inline">{t.landing.ctaPrimary}</span>
            </motion.button>
          </div>
        </div>

        {/* Continuous scroll progress hairline (compositor scaleX only) */}
        <motion.div
          style={{ scaleX: smoothPageProgress }}
          className="h-[2px] bg-[#f5f5f7]/75 origin-left"
          aria-hidden="true"
        />
      </header>

      <main id="top" className="flex-1">
        {/* 1. HERO — Proposition + Scroll-Linked 3D Obsidian Monolith */}
        <section
          ref={heroRef}
          className="relative max-w-[1160px] mx-auto px-[18px] sm:px-6 pt-10 sm:pt-14 lg:pt-16 pb-16 lg:pb-24"
        >
          <div className="max-w-3xl mx-auto text-center">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
              className="text-xs sm:text-sm font-medium text-[#92929b]"
            >
              {t.landing.kicker}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: EASE_OUT_EXPO }}
              className="mt-4 text-[clamp(2.25rem,4.6vw,3.95rem)] font-extrabold tracking-tight leading-[1.06] text-[#f5f5f7] text-balance"
            >
              {t.landing.headline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="mt-5 text-[15px] sm:text-base text-[#92929b] leading-relaxed max-w-2xl mx-auto"
            >
              {t.landing.subheadline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT_EXPO }}
              className="mt-7 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                onClick={onCreateMailbox}
                className="btn-sheen min-h-[48px] px-6 rounded-full bg-[#f5f5f7] hover:bg-white text-[#080809] text-sm font-bold inline-flex items-center gap-2 transition-colors shadow-[0_10px_32px_rgba(245,245,247,0.14)] whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.landing.ctaPrimary}</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                onClick={onStartDemo}
                className="min-h-[48px] px-5 rounded-full bg-[#121214] hover:bg-[#19191d] border border-white/[0.1] hover:border-white/[0.18] text-sm font-semibold text-[#f5f5f7] inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{t.landing.ctaDemo}</span>
                <ArrowRight className="w-4 h-4 text-[#92929b]" aria-hidden="true" />
              </motion.button>
            </motion.div>
          </div>

          {/* 3D Perspective Product Monolith */}
          <div className="mt-12 lg:mt-14 [perspective:1400px]" aria-label={t.landing.previewLabel}>
            <motion.div
              style={{
                rotateX: monolithRotateX,
                scale: monolithScale,
                y: monolithY,
                transformStyle: 'preserve-3d',
              }}
              className="relative max-w-[980px] mx-auto rounded-[28px] bg-[#121214] border border-white/[0.09] p-4 sm:p-6 shadow-[0_32px_90px_rgba(0,0,0,0.75)] origin-top"
            >
              {/* Top specular edge */}
              <div
                className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
                {/* Left preview column: active mailbox + stats + curve */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
                  <div className="space-y-3">
                    <div>
                      <div className="text-[11px] text-[#92929b]">{t.temporaryInbox}</div>
                      <div className="text-2xl font-extrabold tracking-tight text-[#f5f5f7] mt-0.5">
                        sinta.senja
                      </div>
                      <div className="text-xs font-mono text-[#92929b]">@kertas.example</div>
                    </div>

                    <div className="h-11 px-4 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-bold flex items-center justify-center gap-2">
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.copyAddress}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.06] p-3">
                        <div className="text-[10px] text-[#55c99a] font-medium">Live</div>
                        <div className="text-lg font-bold text-[#f5f5f7] tabular-nums mt-1">3</div>
                        <div className="text-[10px] text-[#92929b] truncate">{t.statIncoming}</div>
                      </div>
                      <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.06] p-3">
                        <div className="text-[10px] text-[#e4b66a] font-medium tabular-nums">+2</div>
                        <div className="text-lg font-bold text-[#f5f5f7] tabular-nums mt-1">2</div>
                        <div className="text-[10px] text-[#92929b] truncate">{t.statUnread}</div>
                      </div>
                      <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.06] p-3">
                        <div className="text-[10px] text-[#92929b] tabular-nums">0%</div>
                        <div className="text-sm font-bold text-[#f5f5f7] tabular-nums mt-1.5">
                          180 KB
                        </div>
                        <div className="text-[10px] text-[#92929b] truncate">38.1 MB</div>
                      </div>
                    </div>
                  </div>

                  {/* Mini volume sparkline */}
                  <div className="rounded-2xl bg-[#0c0c0e] border border-white/[0.06] px-3.5 pt-3 pb-2">
                    <div className="flex items-center justify-between text-[11px] text-[#92929b] mb-1">
                      <span>{t.cardSessionVolumeTitle}</span>
                      <span className="inline-flex items-center gap-1 text-[#55c99a]">
                        <Radio className="w-3 h-3" aria-hidden="true" />
                        <span>SSE</span>
                      </span>
                    </div>
                    <div className="relative w-full h-11">
                      <svg
                        viewBox="0 0 420 46"
                        preserveAspectRatio="none"
                        className="w-full h-full overflow-visible block"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="hero-monolith-fill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f5f5f7" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#f5f5f7" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={heroSparkArea} fill="url(#hero-monolith-fill)" />
                        <motion.path
                          d={heroSparkLine}
                          fill="none"
                          stroke="#f5f5f7"
                          strokeWidth="2"
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.05, delay: 0.25, ease: EASE_OUT_EXPO }}
                        />
                      </svg>
                      <span
                        className="pointer-events-none absolute -right-0.5 top-[69.6%] -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#f5f5f7]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>

                {/* Right preview column: inbox rows */}
                <div className="lg:col-span-7 rounded-2xl bg-[#0c0c0e] border border-white/[0.06] overflow-hidden flex flex-col">
                  <div className="px-4 py-3.5 border-b border-white/[0.06] flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#f5f5f7]">{t.navInbox}</span>
                    <span className="text-xs text-[#92929b] tabular-nums">
                      3 {t.statIncoming.toLowerCase()}
                    </span>
                  </div>
                  <div className="divide-y divide-white/[0.06] flex-1">
                    {PREVIEW_ROWS.map((row, idx) => (
                      <motion.div
                        key={row.subject}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.35,
                          delay: 0.28 + idx * 0.08,
                          ease: EASE_OUT_EXPO,
                        }}
                        className="px-4 py-3.5 flex items-center gap-3 hover:bg-white/[0.025] transition-colors"
                      >
                        <div className="w-2 flex justify-center shrink-0" aria-hidden="true">
                          {row.unread && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#f5f5f7]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span
                              className={`truncate ${
                                row.unread
                                  ? 'font-semibold text-[#f5f5f7]'
                                  : 'font-medium text-[#d7d7dc]'
                              }`}
                            >
                              {row.sender}
                            </span>
                            <span className="text-[11px] text-[#92929b] tabular-nums shrink-0">
                              {row.time}
                            </span>
                          </div>
                          <div
                            className={`text-sm truncate mt-0.5 ${
                              row.unread ? 'font-semibold text-[#f5f5f7]' : 'text-[#92929b]'
                            }`}
                          >
                            {row.subject}
                          </div>
                          {row.attachment && (
                            <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#92929b]">
                              <Paperclip className="w-3 h-3" aria-hidden="true" />
                              <span>{t.labelAttachment}</span>
                            </div>
                          )}
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#92929b] shrink-0" aria-hidden="true" />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="mt-8 flex justify-center">
            <a
              href="#cara-kerja"
              className="inline-flex items-center gap-2 text-xs text-[#92929b] hover:text-[#f5f5f7] transition-colors"
            >
              <span>{t.landing.scrollHint}</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* 2. PINNED SCROLLYTELLING — 4-Step Narrative */}
        <section
          id="cara-kerja"
          className="relative max-w-[1160px] mx-auto px-[18px] sm:px-6 py-20 lg:py-28 border-t border-white/[0.06]"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="max-w-2xl"
          >
            <p className="text-xs font-medium text-[#92929b]">{t.landing.storyKicker}</p>
            <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-tight text-[#f5f5f7] text-balance">
              {t.landing.storyHeading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#92929b] leading-relaxed">
              {t.landing.storySubheading}
            </p>
          </motion.div>

          {/* Desktop sticky scrollytelling stage */}
          <div
            ref={storyRef}
            className="hidden lg:grid lg:grid-cols-12 gap-12 items-start mt-16 relative"
          >
            {/* Left column: progress rail + 4 narrative steps */}
            <div className="lg:col-span-5 relative pl-7">
              <div
                className="absolute left-0 top-6 bottom-6 w-px bg-white/[0.09]"
                aria-hidden="true"
              >
                <motion.div
                  style={{ scaleY: smoothStoryProgress }}
                  className="w-full h-full bg-[#f5f5f7] origin-top"
                />
              </div>

              {t.landing.steps.map((step, idx) => {
                const isActive = activeStep === idx;
                return (
                  <button
                    key={step.index}
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`w-full text-left min-h-[52vh] flex flex-col justify-center py-8 transition-opacity duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-xl ${
                      isActive ? 'opacity-100' : 'opacity-40 hover:opacity-75'
                    }`}
                  >
                    <span className="font-mono text-xs text-[#92929b] tabular-nums">
                      {step.index}.
                    </span>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#f5f5f7]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#b4b4bc] leading-relaxed max-w-md">
                      {step.body}
                    </p>
                    <p className="mt-3 text-xs text-[#92929b]">{step.detail}</p>
                  </button>
                );
              })}
            </div>

            {/* Right column: sticky visual stage */}
            <div className="lg:col-span-7 lg:sticky lg:top-24 pt-6">
              <motion.div style={{ y: stageParallaxY }}>
                <ScrollyStageVisual activeStep={activeStep} t={t} />
              </motion.div>
            </div>
          </div>

          {/* Mobile stacked narrative (preserves clarity without fighting short sticky viewports) */}
          <div className="lg:hidden mt-10 space-y-10">
            {t.landing.steps.map((step, idx) => (
              <motion.article
                key={step.index}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
                className="space-y-4"
              >
                <div>
                  <span className="font-mono text-xs text-[#92929b] tabular-nums">
                    {step.index}.
                  </span>
                  <h3 className="mt-1.5 text-xl font-bold tracking-tight text-[#f5f5f7]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#92929b] leading-relaxed">{step.body}</p>
                </div>
                <ScrollyStageVisual activeStep={idx} t={t} compact />
              </motion.article>
            ))}
          </div>
        </section>

        {/* 3. ASYMMETRIC BENTO — Capabilities & Proof */}
        <section
          id="keamanan"
          className="max-w-[1160px] mx-auto px-[18px] sm:px-6 py-20 lg:py-24 border-t border-white/[0.06]"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="max-w-2xl"
          >
            <p className="text-xs font-medium text-[#92929b]">{t.landing.bentoKicker}</p>
            <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-tight text-[#f5f5f7] text-balance">
              {t.landing.bentoHeading}
            </h2>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Wide Card 1 */}
            <SpotlightCard
              lift
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
              className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#f5f5f7]">
                  {t.landing.bentoSandboxTitle}
                </h3>
                <p className="mt-2 text-sm text-[#92929b] leading-relaxed max-w-xl">
                  {t.landing.bentoSandboxBody}
                </p>
              </div>
              <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                {t.landing.bentoSandboxItems.map((item) => (
                  <li
                    key={item}
                    className="py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#d7d7dc]"
                  >
                    <Check
                      className="w-4 h-4 text-[#55c99a] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>

            {/* Compact Card 1: 8 QPS Rate-Limit */}
            <SpotlightCard
              lift
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: 0.06, ease: EASE_OUT_EXPO }}
              className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#f5f5f7] tabular-nums">
                  {t.landing.bentoRateValue}
                </div>
                <h3 className="mt-3 text-base sm:text-lg font-bold tracking-tight text-[#f5f5f7]">
                  {t.landing.bentoRateTitle}
                </h3>
                <p className="mt-2 text-sm text-[#92929b] leading-relaxed">
                  {t.landing.bentoRateBody}
                </p>
              </div>

              <svg
                viewBox="0 0 420 48"
                preserveAspectRatio="none"
                className="w-full h-12 overflow-visible block"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="bento-rate-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f5f5f7" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#f5f5f7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={rateSparkArea} fill="url(#bento-rate-fill)" />
                <motion.path
                  d={rateSparkLine}
                  fill="none"
                  stroke="#f5f5f7"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
                />
              </svg>
            </SpotlightCard>

            {/* Compact Card 2: Dual Sync */}
            <SpotlightCard
              lift
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#f5f5f7]">
                  SSE + Polling
                </div>
                <h3 className="mt-3 text-base sm:text-lg font-bold tracking-tight text-[#f5f5f7]">
                  {t.landing.bentoSyncTitle}
                </h3>
                <p className="mt-2 text-sm text-[#92929b] leading-relaxed">
                  {t.landing.bentoSyncBody}
                </p>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2 items-end h-12" aria-hidden="true">
                  {[0.92, 0.56, 0.34].map((h, i) => (
                    <motion.span
                      key={i}
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: h }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ ...SPRING_SOFT, delay: i * 0.08 }}
                      className={`h-full rounded-t-md origin-bottom block ${
                        i === 0 ? 'bg-[#55c99a]' : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px] text-[#92929b] font-mono">
                  <span className="text-[#55c99a] truncate">Mercure SSE</span>
                  <span className="truncate">{lang === 'id' ? 'Polling 12d' : 'Polling 12s'}</span>
                  <span className="truncate">Backoff</span>
                </div>
              </div>
            </SpotlightCard>

            {/* Wide Card 2: Interactive Reader Modes */}
            <SpotlightCard
              lift
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5"
            >
              <div>
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#f5f5f7]">
                  {t.landing.bentoReaderTitle}
                </h3>
                <p className="mt-2 text-sm text-[#92929b] leading-relaxed max-w-xl">
                  {t.landing.bentoReaderBody}
                </p>
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center p-1 rounded-full bg-[#0c0c0e] border border-white/[0.07]">
                  {(
                    [
                      { id: 'html', label: t.tabHtml },
                      { id: 'text', label: t.tabText },
                      { id: 'source', label: t.tabSource },
                    ] as const
                  ).map((item) => {
                    const active = readerTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setReaderTab(item.id)}
                        className={`relative min-h-[34px] px-3.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active ? 'text-[#080809]' : 'text-[#92929b] hover:text-[#f5f5f7]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="bento-reader-pill"
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-full bg-[#f5f5f7]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-white/[0.06] pt-3 min-h-[64px]">
                  <AnimatePresence mode="wait" initial={false}>
                    {readerTab === 'html' && (
                      <motion.p
                        key="bento-html"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                        className="text-sm text-[#e4e4e7] leading-relaxed"
                      >
                        {lang === 'id'
                          ? 'Gunakan kode verifikasi 492-810 dalam 10 menit untuk menyelesaikan proses masuk Anda.'
                          : 'Use verification code 492-810 within 10 minutes to finish signing in.'}
                      </motion.p>
                    )}
                    {readerTab === 'text' && (
                      <motion.p
                        key="bento-text"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                        className="text-xs font-mono text-[#d7d7dc] leading-relaxed"
                      >
                        {lang === 'id'
                          ? 'Halo, kode Anda: 492-810. Abaikan pesan ini jika Anda tidak meminta akses.'
                          : 'Hello, your code is: 492-810. Ignore this message if you did not request access.'}
                      </motion.p>
                    )}
                    {readerTab === 'source' && (
                      <motion.p
                        key="bento-source"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                        className="text-[11px] font-mono text-[#92929b] leading-relaxed truncate"
                      >
                        From: NusaPay Security &lt;no-reply@nusapay.example&gt; · MIME-Version: 1.0
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* 4. HONEST BOUNDARIES & FINAL CONVERSION */}
        <section
          id="batasan"
          className="max-w-[1160px] mx-auto px-[18px] sm:px-6 py-20 lg:py-24 border-t border-white/[0.06]"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="max-w-2xl"
          >
            <p className="text-xs font-medium text-[#92929b]">{t.landing.limitsKicker}</p>
            <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-tight text-[#f5f5f7] text-balance">
              {t.landing.limitsHeading}
            </h2>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            >
              <h3 className="text-sm font-semibold text-[#55c99a] pb-3 border-b border-white/[0.08]">
                {t.landing.limitsDoTitle}
              </h3>
              <ul className="divide-y divide-white/[0.06]">
                {t.landing.limitsDoItems.map((item) => (
                  <li key={item} className="py-3.5 text-sm text-[#e4e4e7] leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: 0.08, ease: EASE_OUT_EXPO }}
            >
              <h3 className="text-sm font-semibold text-[#e4b66a] pb-3 border-b border-white/[0.08]">
                {t.landing.limitsDontTitle}
              </h3>
              <ul className="divide-y divide-white/[0.06]">
                {t.landing.limitsDontItems.map((item) => (
                  <li key={item} className="py-3.5 text-sm text-[#92929b] leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Final Conversion Block */}
          <motion.div
            id="mulai"
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            className="mt-24 pt-16 border-t border-white/[0.07] text-center max-w-2xl mx-auto"
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#f5f5f7] text-balance">
              {t.landing.finalHeading}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#92929b] leading-relaxed">
              {t.landing.finalSubheading}
            </p>
            <div className="mt-8 flex flex-col items-center gap-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                onClick={onCreateMailbox}
                className="btn-sheen min-h-[50px] px-7 rounded-full bg-[#f5f5f7] hover:bg-white text-[#080809] text-sm font-bold inline-flex items-center gap-2 transition-colors shadow-[0_12px_36px_rgba(245,245,247,0.14)] cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.landing.ctaPrimary}</span>
              </motion.button>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#92929b]">
                <button
                  type="button"
                  onClick={onLoginExisting}
                  className="hover:text-[#f5f5f7] underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  {t.loginExisting}
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onStartDemo}
                  className="hover:text-[#f5f5f7] underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  {t.landing.ctaDemo}
                </button>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Quiet Footer with mandatory Mail.tm attribution & language switch */}
      <footer className="border-t border-white/[0.06] py-8">
        <div className="max-w-[1160px] mx-auto px-[18px] sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#92929b]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-[#f5f5f7]">{t.appName}</span>
            <span aria-hidden="true">·</span>
            <span>{t.temporaryInbox}</span>
            <span aria-hidden="true">·</span>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeLanguage('id')}
                className={`transition-colors cursor-pointer ${
                  lang === 'id' ? 'text-[#f5f5f7] font-semibold' : 'hover:text-[#f5f5f7]'
                }`}
              >
                Indonesia
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`transition-colors cursor-pointer ${
                  lang === 'en' ? 'text-[#f5f5f7] font-semibold' : 'hover:text-[#f5f5f7]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://mail.tm/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#d7d7dc] hover:text-white font-medium inline-flex items-center gap-1 transition-colors"
            >
              <span>{t.attributionLabel}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href="https://docs.mail.tm/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#f5f5f7] transition-colors"
            >
              {t.docsLinkLabel}
            </a>
            <a
              href="https://mail.tm/en/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#f5f5f7] transition-colors"
            >
              {t.termsLinkLabel}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
