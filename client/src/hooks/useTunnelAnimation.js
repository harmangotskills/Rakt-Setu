import { useEffect, useRef } from 'react';

export const TUNNEL_CARDS_CONFIG = [
  { id: 'card-o-neg', targetX: -340, targetY: -210, targetZ: -90, rx: 8, ry: 10, rz: -2 },
  { id: 'card-stat-trauma', targetX: 340, targetY: -210, targetZ: -90, rx: 8, ry: -10, rz: 2 },
  { id: 'card-apheresis-info', targetX: -560, targetY: -40, targetZ: -70, rx: 0, ry: 16, rz: -1 },
  { id: 'card-hosp-rajindra', targetX: 560, targetY: -40, targetZ: -70, rx: 0, ry: -16, rz: 1 },
  { id: 'card-a-pos', targetX: -530, targetY: 160, targetZ: -100, rx: -6, ry: 15, rz: -1 },
  { id: 'card-ab-pos', targetX: 530, targetY: 160, targetZ: -100, rx: -6, ry: -15, rz: 1 },
  { id: 'card-depot-storage', targetX: -260, targetY: 310, targetZ: -120, rx: -10, ry: 8, rz: -1 },
  { id: 'card-donor-aarav', targetX: 260, targetY: 310, targetZ: -120, rx: -10, ry: -8, rz: 1 }
];

/**
 * 60fps GPU-accelerated 3D perspective tunnel scroll & parallax hook.
 * Mutates style properties directly via React refs to avoid per-frame React re-renders.
 */
export function useTunnelAnimation() {
  const heroTrackRef = useRef(null);
  const worldStageRef = useRef(null);
  const heroContentRef = useRef(null);
  const scrollCueRef = useRef(null);
  const heartCoreRef = useRef(null);
  const heartSvgRef = useRef(null);
  const heartBpmRef = useRef(null);
  const hudRefs = useRef([]);
  const cardRefs = useRef({});

  const registerCardRef = (id) => (el) => {
    if (el) {
      cardRefs.current[id] = el;
    } else {
      delete cardRefs.current[id];
    }
  };

  const registerHudRef = (idx) => (el) => {
    hudRefs.current[idx] = el;
  };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let activeHoveredId = null;

    const cardHoverMap = {};
    TUNNEL_CARDS_CONFIG.forEach((cfg) => {
      cardHoverMap[cfg.id] = { current: 0, target: 0 };
    });

    const getScrollProgress = () => {
      const heroTrack = heroTrackRef.current;
      if (!heroTrack) return 0;
      const rect = heroTrack.getBoundingClientRect();
      const maxScroll = heroTrack.offsetHeight - window.innerHeight;
      if (maxScroll <= 0) return 0;
      return Math.max(0, Math.min(1, -rect.top / maxScroll));
    };

    let targetProgress = getScrollProgress();
    let currentProgress = targetProgress;

    const handleMouseMove = (e) => {
      const halfWidth = window.innerWidth / 2 || 1;
      const halfHeight = window.innerHeight / 2 || 1;
      targetMouseX = (e.clientX - halfWidth) / halfWidth;
      targetMouseY = (e.clientY - halfHeight) / halfHeight;
    };

    const handleScrollOrResize = () => {
      targetProgress = getScrollProgress();
    };

    const hoverCleanups = [];
    TUNNEL_CARDS_CONFIG.forEach((cfg) => {
      const el = cardRefs.current[cfg.id];
      if (!el) return;
      const onEnter = () => {
        activeHoveredId = cfg.id;
        cardHoverMap[cfg.id].target = 1;
      };
      const onLeave = () => {
        if (activeHoveredId === cfg.id) activeHoveredId = null;
        cardHoverMap[cfg.id].target = 0;
      };
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
      hoverCleanups.push(() => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      });
    });

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    let rafId = null;

    const renderFrame = () => {
      mouseX += (targetMouseX - mouseX) * 0.08;
      mouseY += (targetMouseY - mouseY) * 0.08;
      currentProgress += (targetProgress - currentProgress) * 0.12;

      const p = currentProgress;
      const isDesktop = window.innerWidth > 768;
      const worldStage = worldStageRef.current;

      if (isDesktop && worldStage) {
        const tiltX = -mouseY * 6;
        const tiltY = mouseX * 8;
        worldStage.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

        const screenFactor = Math.max(0.68, Math.min(1.0, window.innerWidth / 1300));

        const heroContent = heroContentRef.current;
        if (heroContent) {
          if (p <= 0.08) {
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translate3d(0, 0, 0) scale(1)';
            heroContent.style.pointerEvents = 'auto';
          } else if (p <= 0.35) {
            const tFade = (p - 0.08) / (0.35 - 0.08);
            const opacity = Math.max(0, 1 - tFade);
            const scale = 1 - tFade * 0.06;
            const translateY = -tFade * 40;
            heroContent.style.opacity = opacity.toFixed(3);
            heroContent.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale.toFixed(3)})`;
            heroContent.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
          } else {
            heroContent.style.opacity = '0';
            heroContent.style.pointerEvents = 'none';
          }
        }

        if (scrollCueRef.current) {
          scrollCueRef.current.style.opacity = Math.max(0, 1 - p * 5).toFixed(3);
        }

        const heartCore = heartCoreRef.current;
        const heartSvg = heartSvgRef.current;
        if (heartCore && heartSvg) {
          const cardiacCycle = (performance.now() / 1000) * (72 / 60) * Math.PI * 2;
          const lub = Math.pow(Math.max(0, Math.sin(cardiacCycle)), 8) * 0.13;
          const dub = Math.pow(Math.max(0, Math.sin(cardiacCycle - 0.52)), 12) * 0.20;
          const beatScale = 1.0 + lub + dub;

          if (heartBpmRef.current) {
            heartBpmRef.current.textContent = '72 BPM';
          }

          let heartOpacity = 0;
          let heartZ = -2800;
          let heartScale = 0.08;
          let heartPointer = 'none';

          if (p <= 0.08) {
            heartOpacity = 0;
            heartZ = -2800;
            heartScale = 0.08;
            heartPointer = 'none';
          } else if (p <= 0.38) {
            const t = (p - 0.08) / (0.38 - 0.08);
            const ease = t * t * (3 - 2 * t);
            heartOpacity = Math.min(1, t * 1.25);
            heartZ = -2800 + (-40 - -2800) * ease;
            heartScale = 0.08 + (1.0 - 0.08) * ease;
            heartPointer = heartOpacity > 0.4 ? 'auto' : 'none';
          } else if (p <= 0.72) {
            heartOpacity = 1;
            heartZ = -40;
            heartScale = 1.0;
            heartPointer = 'auto';
          } else {
            const tExit = (p - 0.72) / (1.0 - 0.72);
            heartOpacity = Math.max(0, 1 - tExit * 1.5);
            heartZ = -40 + tExit * 350;
            heartScale = 1.0 + tExit * 0.2;
            heartPointer = heartOpacity > 0.3 ? 'auto' : 'none';
          }

          const parallaxX = mouseX * -15;
          const parallaxY = mouseY * -12;

          heartSvg.style.transform = `scale(${beatScale.toFixed(3)})`;
          heartCore.style.transform = `translate(-50%, -50%) translate3d(${(parallaxX * 0.4).toFixed(1)}px, ${(parallaxY * 0.4).toFixed(1)}px, ${heartZ.toFixed(1)}px) scale(${heartScale.toFixed(3)})`;
          heartCore.style.opacity = heartOpacity.toFixed(3);
          heartCore.style.pointerEvents = heartPointer;
        }

        let hudOpacity = 0;
        if (p >= 0.14 && p <= 0.76) {
          const tIn = Math.min(1, (p - 0.14) / 0.14);
          const tOut = Math.min(1, (0.76 - p) / 0.12);
          hudOpacity = Math.min(tIn, tOut);
        }
        hudRefs.current.forEach((hud) => {
          if (hud) hud.style.opacity = hudOpacity.toFixed(2);
        });

        TUNNEL_CARDS_CONFIG.forEach((cfg) => {
          const el = cardRefs.current[cfg.id];
          if (!el) return;

          let opacity = 0;
          let scale = 0.08;
          let z = -4000;
          let x = cfg.targetX * screenFactor;
          let y = cfg.targetY * screenFactor;
          let rx = cfg.rx;
          let ry = cfg.ry;
          const rz = cfg.rz;
          let pointerEvents = 'none';

          if (p <= 0.08) {
            opacity = 0;
            scale = 0.08;
            z = -4000;
            pointerEvents = 'none';
          } else if (p <= 0.35) {
            const t = (p - 0.08) / (0.35 - 0.08);
            const ease = t * t * (3 - 2 * t);
            opacity = Math.min(1, t * 1.15);
            scale = 0.08 + (0.55 - 0.08) * ease;
            z = -4000 + (-1000 - -4000) * ease;
            rx = cfg.rx * (0.6 + 0.4 * ease);
            ry = cfg.ry * (0.6 + 0.4 * ease);
            pointerEvents = 'none';
          } else if (p <= 0.72) {
            const t = (p - 0.35) / (0.72 - 0.35);
            const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            opacity = 1;
            scale = 0.55 + (1.0 - 0.55) * ease;
            z = -1000 + (cfg.targetZ - -1000) * ease;
            pointerEvents = 'auto';
          } else {
            const t = (p - 0.72) / (1.0 - 0.72);
            scale = 1.0 + t * 0.25;
            z = cfg.targetZ + t * 400;
            x = cfg.targetX * screenFactor * (1 + t * 0.2);
            y = cfg.targetY * screenFactor * (1 + t * 0.2);
            opacity = Math.max(0, 1 - t * 1.5);
            pointerEvents = opacity > 0.35 ? 'auto' : 'none';
          }

          const parallaxX = mouseX * -15;
          const parallaxY = mouseY * -12;

          const hState = cardHoverMap[cfg.id];
          hState.current += (hState.target - hState.current) * 0.18;
          const h = hState.current;

          const popZ = z + h * 220;
          const popScale = scale + h * 0.14;
          const popRx = rx * (1 - h * 0.8);
          const popRy = ry * (1 - h * 0.8);

          let displayOpacity = opacity;
          if (activeHoveredId && activeHoveredId !== cfg.id) {
            displayOpacity = Math.max(0.38, opacity * 0.48);
            el.classList.add('is-dimmed');
          } else {
            el.classList.remove('is-dimmed');
          }

          if (h > 0.04) {
            el.classList.add('is-hovered');
            el.style.zIndex = '120';
          } else {
            el.classList.remove('is-hovered');
            el.style.zIndex = String(Math.max(1, Math.round(20 + z / 50)));
          }

          el.style.transform = `translate(-50%, -50%) translate3d(${(x + parallaxX).toFixed(1)}px, ${(y + parallaxY).toFixed(1)}px, ${popZ.toFixed(1)}px) scale(${popScale.toFixed(3)}) rotateX(${popRx.toFixed(1)}deg) rotateY(${popRy.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg)`;
          el.style.opacity = displayOpacity.toFixed(3);
          el.style.pointerEvents = pointerEvents;
        });
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      hoverCleanups.forEach((fn) => fn());
    };
  }, []);

  return {
    heroTrackRef,
    worldStageRef,
    heroContentRef,
    scrollCueRef,
    heartCoreRef,
    heartSvgRef,
    heartBpmRef,
    registerCardRef,
    registerHudRef
  };
}
