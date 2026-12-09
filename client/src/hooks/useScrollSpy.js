import { useCallback, useEffect, useRef, useState } from 'react';

export const SPY_SECTION_IDS = [
  'hero',
  'how-it-works',
  'impact',
  'emergency-requests',
  'compatibility',
  'portals',
];

/**
 * Tracks active landing section via IntersectionObserver + rAF scroll listener
 * and exposes smooth anchor scrolling with fixed-navbar offset.
 */
export function useScrollSpy(sectionIds = SPY_SECTION_IDS, navRef = null) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] || 'hero');
  const [isNavScrolled, setIsNavScrolled] = useState(false);
  const rafRef = useRef(null);
  const isManualScrollRef = useRef(false);
  const manualScrollTimerRef = useRef(null);

  const getNavHeight = useCallback(() => {
    if (navRef && navRef.current) {
      return navRef.current.getBoundingClientRect().height || 80;
    }
    const navEl = document.getElementById('rs-nav-floating');
    return navEl ? navEl.getBoundingClientRect().height || 80 : 80;
  }, [navRef]);

  const determineActiveSection = useCallback(() => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const navHeight = getNavHeight();
    setIsNavScrolled(scrollY > 40);

    if (scrollY < 120) {
      return sectionIds[0] || 'hero';
    }

    const docEl = document.documentElement;
    if (docEl && scrollY + window.innerHeight >= docEl.scrollHeight - 70) {
      return sectionIds[sectionIds.length - 1] || 'portals';
    }

    const triggerY = scrollY + navHeight + 60;
    let current = sectionIds[0] || 'hero';

    for (let i = 0; i < sectionIds.length; i += 1) {
      const id = sectionIds[i];
      const el = document.getElementById(id);
      if (!el) continue;
      const top = el.getBoundingClientRect().top + scrollY;
      if (top <= triggerY) {
        current = id;
      }
    }

    return current;
  }, [getNavHeight, sectionIds]);

  const syncFromScroll = useCallback(() => {
    rafRef.current = null;
    if (isManualScrollRef.current) {
      setIsNavScrolled((window.scrollY || 0) > 40);
      return;
    }
    const nextSection = determineActiveSection();
    setActiveSection((prev) => (prev === nextSection ? prev : nextSection));
  }, [determineActiveSection]);

  const smoothScrollToSection = useCallback(
    (targetId, { updateHash = true } = {}) => {
      if (!targetId) return;
      const cleanId = targetId.replace(/^#/, '');
      const targetEl = document.getElementById(cleanId);
      if (!targetEl) return;

      const navHeight = getNavHeight();
      const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - (navHeight + 15);

      isManualScrollRef.current = true;
      setActiveSection(cleanId);

      if (manualScrollTimerRef.current) {
        window.clearTimeout(manualScrollTimerRef.current);
      }
      manualScrollTimerRef.current = window.setTimeout(() => {
        isManualScrollRef.current = false;
      }, 750);

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth',
      });

      if (updateHash && window.history && typeof window.history.pushState === 'function') {
        try {
          window.history.pushState(null, '', `#${cleanId}`);
        } catch {
          // Ignore pushState restrictions in test/sandboxed contexts
        }
      }
    },
    [getNavHeight]
  );

  useEffect(() => {
    const handleScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    let observer = null;
    if (typeof window.IntersectionObserver === 'function') {
      observer = new window.IntersectionObserver(
        () => {
          if (!isManualScrollRef.current) {
            const next = determineActiveSection();
            setActiveSection((prev) => (prev === next ? prev : next));
          }
        },
        {
          root: null,
          rootMargin: '-15% 0px -55% 0px',
          threshold: [0, 0.15, 0.4],
        }
      );

      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (manualScrollTimerRef.current) {
        window.clearTimeout(manualScrollTimerRef.current);
        manualScrollTimerRef.current = null;
      }
      if (observer) {
        observer.disconnect();
      }
    };
  }, [determineActiveSection, sectionIds, syncFromScroll]);

  return {
    activeSection,
    setActiveSection,
    isNavScrolled,
    smoothScrollToSection,
  };
}
