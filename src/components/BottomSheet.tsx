import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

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

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move focus into dialog container for keyboard accessibility
    const timer = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 20);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      {/* Dimmed blurred backdrop matching reference video overlay */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Elevated Sheet Container */}
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative z-10 w-full ${maxWidthClass} max-h-[90dvh] lg:max-h-[86dvh] flex flex-col bg-[#141417] border-t lg:border border-white/10 rounded-t-[28px] lg:rounded-[26px] shadow-2xl outline-none overflow-hidden`}
      >
        {/* Drag handle (mobile) & top close bar */}
        <div className="shrink-0 pt-2.5 pb-1 px-5 flex items-center justify-between">
          <div className="w-9 lg:hidden" aria-hidden="true" />
          <div className="w-10 h-1 rounded-full bg-white/20 lg:hidden" aria-hidden="true" />
          <div className="hidden lg:block" />
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-[#d7d7dc] transition-colors focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-6 pb-safe">{children}</div>
      </div>
    </div>
  );
}
