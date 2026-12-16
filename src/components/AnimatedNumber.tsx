import React, { useEffect, useRef } from 'react';
import { useMotionValue, useReducedMotion, useSpring } from 'motion/react';

type AnimatedNumberProps = {
  value: number;
  format?: (val: number) => string;
  className?: string;
};

/**
 * Smoothly interpolates numeric readouts directly into a text node via a Motion spring
 * (zero React re-renders per frame while preserving crisp tabular figures).
 */
export function AnimatedNumber({
  value,
  format = (v) => String(Math.round(v)),
  className,
}: AnimatedNumberProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const formatRef = useRef(format);
  formatRef.current = format;

  const motionVal = useMotionValue(value);
  const springVal = useSpring(motionVal, {
    stiffness: 210,
    damping: 26,
    mass: 0.7,
  });

  useEffect(() => {
    if (prefersReduced) {
      motionVal.jump(value);
      springVal.jump(value);
      if (ref.current) {
        ref.current.textContent = formatRef.current(value);
      }
      return;
    }
    motionVal.set(value);
  }, [value, prefersReduced, motionVal, springVal]);

  useEffect(() => {
    const unsubscribe = springVal.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = formatRef.current(latest);
      }
    });
    return unsubscribe;
  }, [springVal]);

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
