import React from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { EASE_OUT_EXPO } from '../utils/motion';

type SpotlightCardProps = HTMLMotionProps<'div'> & {
  lift?: boolean;
};

/**
 * Dark obsidian Bento card with a subtle, GPU-friendly pointer-tracking radial sheen.
 * Updates CSS custom properties directly on pointer move to avoid React re-renders.
 */
export function SpotlightCard({
  className = '',
  lift = false,
  onPointerMove,
  children,
  ...rest
}: SpotlightCardProps) {
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    onPointerMove?.(e);
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      whileHover={
        lift
          ? { y: -2, transition: { duration: 0.22, ease: EASE_OUT_EXPO } }
          : undefined
      }
      className={`spotlight-card rounded-[22px] bg-[#121214] border border-white/[0.07] ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
