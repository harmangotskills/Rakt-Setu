import { useEffect, useRef, useState } from 'react';

const DURATION_MS = 1600;

/**
 * Animates numeric impact counters once when the section enters the viewport
 * using a 1600ms ease-out quart curve.
 */
export function useAnimatedCounters(sectionRef, targets = []) {
  const [counts, setCounts] = useState(() => targets.map(() => 0));
  const hasAnimatedRef = useRef(false);
  const rafRef = useRef(null);

  useEffect(() => {
    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / DURATION_MS);
        const eased = 1 - Math.pow(1 - progress, 4);

        setCounts(targets.map((target) => Math.floor(target * eased)));

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          setCounts(targets.slice());
          rafRef.current = null;
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const el = sectionRef ? sectionRef.current : null;
    if (!el) return undefined;

    if (typeof window.IntersectionObserver !== 'function') {
      startAnimation();
      return () => {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            startAnimation();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [sectionRef, targets]);

  return counts;
}
