import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { EASE_OUT_EXPO, SPRING_SHEET, SPRING_SNAPPY } from '../utils/motion';

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  closeLabel: string;
  children: React.ReactNode;
  maxWidthClass?: string;
};

export function BottomSheet({
  open,
  onClose,
  ariaLabel,
  closeLabel,
  children,
  maxWidthClass = 'lg:max-w-2xl',
}: BottomSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const dragControls = useDragControls();

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move focus into dialog container for keyboard accessibility
    const timer = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 30);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 520) {
      onCloseRef.current();
    }
  };

  const sheetContent = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="bottom-sheet-root"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-end lg:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          {/* Dimmed blurred backdrop matching reference video overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 bg-black/72 backdrop-blur-md"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Elevated Sheet Container with tactile spring rise & swipe-to-dismiss */}
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ y: '100%', opacity: 0.65, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: '100%', opacity: 0, scale: 0.97 }}
            transition={SPRING_SHEET}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.48 }}
            onDragEnd={handleDragEnd}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[90dvh] lg:max-h-[86dvh] flex flex-col bg-[#141417]/98 backdrop-blur-xl border-t lg:border border-white/12 rounded-t-[28px] lg:rounded-[26px] shadow-[0_-20px_60px_rgba(0,0,0,0.65)] lg:shadow-[0_24px_80px_rgba(0,0,0,0.75)] outline-none overflow-hidden will-change-transform`}
          >
            {/* Subtle top edge specular highlight */}
            <div
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
              aria-hidden="true"
            />

            {/* Drag handle (mobile) & top close bar */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="shrink-0 pt-2.5 pb-1 px-5 flex items-center justify-between touch-none cursor-grab active:cursor-grabbing lg:cursor-default"
            >
              <div className="w-9 lg:hidden" aria-hidden="true" />
              <div className="w-10 h-1 rounded-full bg-white/25 lg:hidden" aria-hidden="true" />
              <div className="hidden lg:block" />
              <motion.button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onClose}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.92 }}
                transition={SPRING_SNAPPY}
                aria-label={closeLabel}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-[#d7d7dc] transition-colors focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-6 pb-safe">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(sheetContent, document.body);
}
