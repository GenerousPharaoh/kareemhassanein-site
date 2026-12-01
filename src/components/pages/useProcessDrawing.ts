'use client';

import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';

type Surface = readonly [x: number, y: number, width: number, height: number, radius: number];

export const PROCESS_SURFACES: readonly Surface[][] = [
  [[32, 52, 102, 88, 14], [166, 50, 128, 108, 8], [302, 152, 106, 94, 14]],
  [[92, 46, 256, 54, 5], [92, 112, 256, 54, 5], [92, 178, 256, 54, 5]],
  [[38, 36, 318, 202, 10], [215, 86, 113, 122, 6], [300, 112, 94, 150, 13]],
  [[32, 111, 72, 72, 18], [178, 38, 84, 72, 10], [334, 111, 72, 72, 18]],
];

const attributes = ['x', 'y', 'width', 'height', 'rx'] as const;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The outlines stay on screen and carry both sets of details as they change shape. */
export function useProcessDrawing(root: RefObject<HTMLElement | null>, onStep: (step: number) => void) {
  useEffect(() => {
    const section = root.current;
    const drawing = section?.querySelector<HTMLElement>('[data-process-drawing]');
    if (!section || !drawing) return;

    const boundaries = [...section.querySelectorAll<HTMLElement>('[data-process-step]')].slice(1);
    const outlines = [...drawing.querySelectorAll<SVGRectElement>('[data-process-surface]')];
    const details = [...drawing.querySelectorAll<SVGGElement>('[data-process-detail]')].map(element => ({
      element,
      scene: Number(element.dataset.scene),
      surface: Number(element.dataset.processDetail),
    }));
    const support = [...drawing.querySelectorAll<SVGElement>('[data-process-support]')];
    const last = PROCESS_SURFACES.length - 1;

    let inView = false;
    let needsRead = true;
    let reduced = prefersReducedMotion();
    let frame = 0;
    let time = 0;
    let target = 0;
    let position: number | null = null;
    let step = 0;
    let line = 0;
    let span = 0;

    const paint = (progress: number) => {
      const from = Math.floor(progress);
      const to = Math.min(from + 1, last);
      const part = progress - from;
      const blend = part * part * (3 - 2 * part);
      const weight = (i: number) => i === from ? 1 - blend : i === to ? blend : 0;
      const surfaces = PROCESS_SURFACES[from].map((surface, i) =>
        surface.map((value, j) => value + (PROCESS_SURFACES[to][i][j] - value) * blend),
      );

      outlines.forEach((outline, i) => {
        attributes.forEach((attr, j) => outline.setAttribute(attr, surfaces[i][j].toFixed(2)));
      });
      details.forEach(({element, scene, surface}) => {
        const opacity = weight(scene);
        element.style.opacity = String(opacity);
        if (!opacity) return;
        const [x, y, w, h] = surfaces[surface];
        const [, , sourceW, sourceH] = PROCESS_SURFACES[scene][surface];
        element.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(w / sourceW).toFixed(4)} ${(h / sourceH).toFixed(4)})`);
      });
      support.forEach(element => { element.style.opacity = String(weight(Number(element.dataset.processSupport))); });
      drawing.style.setProperty('--process-position', progress.toFixed(4));
    };

    const tick = (now: number) => {
      frame = 0;
      if (needsRead) {
        // Each step gets a still hold, with a short shared stretch around its leading edge.
        target = boundaries.reduce((progress, row) => {
          const distance = line - row.getBoundingClientRect().top;
          return progress + clamp((distance + span) / (2 * span), 0, 1);
        }, 0);
        needsRead = false;
      }

      const destination = reduced ? Math.round(target) : target;
      const elapsed = time ? Math.min(now - time, 48) : 1000 / 60;
      const next = position === null || reduced ? destination : destination + (position - destination) * Math.exp(-elapsed / 44);
      const settled = Math.abs(destination - next) < 0.002;
      const progress = settled ? destination : next;
      if (progress !== position) paint(progress);
      position = progress;

      const active = Math.round(progress);
      if (step !== active) {
        step = active;
        onStep(active);
      }
      time = settled ? 0 : now;
      if (!settled) frame = requestAnimationFrame(tick);
    };

    const queue = () => {
      needsRead = true;
      if (inView && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      const height = innerHeight;
      const style = getComputedStyle(drawing);
      const pinnedAboveText = innerWidth < 900 && style.position === 'sticky';
      const bottom = (parseFloat(style.top) || 0) + drawing.offsetHeight;
      line = pinnedAboveText
        ? Math.min(height - 50, bottom + clamp((height - bottom) * .23, 54, 108))
        : clamp(height * .46, 150, 350);
      span = clamp(height * .088, 40, 75);
      queue();
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      time = 0;
      position = null;
    };
    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) measure();
      else stop();
    });
    const resize = new ResizeObserver(measure);
    const motion = subscribeMotionPreference(() => {
      reduced = prefersReducedMotion();
      queue();
    });
    const visibility = () => { if (document.hidden) stop(); else measure(); };

    intersection.observe(section);
    resize.observe(section);
    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', visibility);
    measure();

    return () => {
      intersection.disconnect();
      resize.disconnect();
      motion();
      stop();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [root, onStep]);
}
