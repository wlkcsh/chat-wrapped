import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';

interface VelocitySample {
  x: number;
  t: number;
}

function project(velocityPxPerSec: number, decelerationRate = 0.996): number {
  return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function useFluidCarousel(slideCount: number, onIndexChange: (idx: number) => void) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const posRef = useRef(0);
  const velRef = useRef(0);
  const targetRef = useRef(0);
  const stepRef = useRef(564);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const wheelTimerRef = useRef<number | null>(null);

  const dragRef = useRef<{
    active: boolean;
    captured: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startPos: number;
    samples: VelocitySample[];
  } | null>(null);

  const draggedRef = useRef(false);
  const onIndexChangeRef = useRef(onIndexChange);
  onIndexChangeRef.current = onIndexChange;

  const measure = useCallback((): void => {
    const first = cardRefs.current[0];
    const track = trackRef.current;
    if (!first || !track) return;
    const style = window.getComputedStyle(track);
    const gap = Number.parseFloat(style.columnGap || style.gap) || 24;
    stepRef.current = first.offsetWidth + gap;
  }, []);

  const applyPresentation = useCallback((): void => {
    const track = trackRef.current;
    const step = Math.max(1, stepRef.current);
    const pos = posRef.current;
    if (track) {
      track.style.transform = `translate3d(${-pos}px, 0, 0)`;
    }
    const cards = cardRefs.current;
    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i];
      if (!card) continue;
      const dist = Math.abs(i * step - pos) / step;
      const t = Math.min(1, dist);
      const scale = 1 - t * 0.08;
      const opacity = 1 - t * 0.38;
      card.style.transform = `scale(${scale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);
    }
  }, []);

  const stopSpring = useCallback((): void => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startSpring = useCallback(
    (targetIdx: number, initialVelocity = 0, bouncy = false): void => {
      const clampedIdx = clamp(targetIdx, 0, Math.max(0, slideCount - 1));
      targetRef.current = clampedIdx * stepRef.current;
      velRef.current = initialVelocity;
      onIndexChangeRef.current(clampedIdx);

      stopSpring();
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        posRef.current = targetRef.current;
        velRef.current = 0;
        applyPresentation();
        return;
      }
      lastTimeRef.current = performance.now();

      const stiffness = 260;
      const damping = bouncy ? 25 : 32;

      const tick = (now: number): void => {
        const dt = Math.min(0.032, (now - lastTimeRef.current) / 1000);
        lastTimeRef.current = now;

        const displacement = posRef.current - targetRef.current;
        const accel = -stiffness * displacement - damping * velRef.current;
        velRef.current += accel * dt;
        posRef.current += velRef.current * dt;

        applyPresentation();

        if (Math.abs(displacement) < 0.4 && Math.abs(velRef.current) < 4) {
          posRef.current = targetRef.current;
          velRef.current = 0;
          applyPresentation();
          rafRef.current = null;
          return;
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [applyPresentation, slideCount, stopSpring],
  );

  useEffect(() => {
    measure();
    applyPresentation();
    const onResize = (): void => {
      const prevStep = Math.max(1, stepRef.current);
      const currentIdx = Math.round(targetRef.current / prevStep);
      measure();
      posRef.current = clamp(currentIdx, 0, Math.max(0, slideCount - 1)) * stepRef.current;
      targetRef.current = posRef.current;
      applyPresentation();
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      stopSpring();
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    };
  }, [applyPresentation, measure, slideCount, stopSpring]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (event: WheelEvent): void => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      stopSpring();
      const maxPos = Math.max(0, (slideCount - 1) * stepRef.current);
      const nextRaw = posRef.current + event.deltaX;
      if (nextRaw < 0) {
        posRef.current = -rubberband(-nextRaw, stepRef.current);
      } else if (nextRaw > maxPos) {
        posRef.current = maxPos + rubberband(nextRaw - maxPos, stepRef.current);
      } else {
        posRef.current = nextRaw;
      }
      applyPresentation();

      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(() => {
        const nearest = Math.round(posRef.current / Math.max(1, stepRef.current));
        startSpring(nearest, 0, false);
      }, 95);
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [applyPresentation, slideCount, startSpring, stopSpring]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) return;
    stopSpring();
    draggedRef.current = false;
    dragRef.current = {
      active: true,
      captured: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPos: posRef.current,
      samples: [{ x: event.clientX, t: performance.now() }],
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current;
    if (!drag || !drag.active) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.captured) {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        dragRef.current = null;
        return;
      }
      drag.captured = true;
      draggedRef.current = true;
      event.currentTarget.setPointerCapture(drag.pointerId);
    }

    const maxPos = Math.max(0, (slideCount - 1) * stepRef.current);
    const rawPos = drag.startPos - dx;
    if (rawPos < 0) {
      posRef.current = -rubberband(-rawPos, stepRef.current);
    } else if (rawPos > maxPos) {
      posRef.current = maxPos + rubberband(rawPos - maxPos, stepRef.current);
    } else {
      posRef.current = rawPos;
    }

    const now = performance.now();
    drag.samples.push({ x: event.clientX, t: now });
    if (drag.samples.length > 6) drag.samples.shift();

    applyPresentation();
  };

  const onPointerUp = (): void => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || !drag.captured) return;

    const first = drag.samples[0];
    const last = drag.samples[drag.samples.length - 1];
    const dt = Math.max(1, last.t - first.t);
    const releaseVelocity = -((last.x - first.x) / dt) * 1000;

    const projected = posRef.current + project(releaseVelocity, 0.996);
    const targetIdx = Math.round(projected / Math.max(1, stepRef.current));
    startSpring(targetIdx, releaseVelocity, Math.abs(releaseVelocity) > 250);
  };

  return {
    stageRef,
    trackRef,
    cardRefs,
    draggedRef,
    goToSlide: (idx: number) => startSpring(idx, 0, false),
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}
