'use client';

import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { processTrace } from './processTrace';

type Surface = readonly [x: number, y: number, width: number, height: number, radius: number];

export const PROCESS_SURFACES: readonly Surface[][] = [
  [[32, 52, 102, 88, 14], [166, 50, 128, 108, 8], [302, 152, 106, 94, 14]],
  [[92, 46, 256, 54, 5], [92, 112, 256, 54, 5], [92, 178, 256, 54, 5]],
  [[38, 36, 318, 202, 10], [215, 86, 113, 122, 6], [300, 112, 94, 150, 13]],
  [[32, 111, 72, 72, 18], [178, 38, 84, 72, 10], [334, 111, 72, 72, 18]],
];

const attributes = ['x', 'y', 'width', 'height', 'rx'] as const;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const ease = (t: number) => t * t * (3 - 2 * t);
const lifts = [[-14, 12, 17], [-20, -10, 18], [-9, -24, 14]];

/** The outlines stay on screen and carry both sets of details as they change shape. */
export function useProcessDrawing(root: RefObject<HTMLElement | null>, onStep: (step: number) => void) {
  useEffect(() => {
    const section = root.current;
    const drawing = section?.querySelector<HTMLElement>('[data-process-drawing]');
    if (!section || !drawing) return;

    const [first, ...boundaries] = section.querySelectorAll<HTMLElement>('[data-process-step]');
    const final = boundaries.at(-1);
    const guide = drawing.querySelector<SVGPathElement>('[data-process-guide]');
    const trace = drawing.querySelector<SVGPathElement>('[data-process-trace]');
    const marker = drawing.querySelector<SVGGElement>('[data-process-marker]');
    if (!first || !final || !guide || !trace || !marker) return;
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
    let routeTarget = 0;
    let position: number | null = null;
    let traced: number | null = null;
    let step = 0;
    let line = 0;
    let span = 0;

    const paint = (progress: number, travelled: number) => {
      const from = Math.floor(progress);
      const to = Math.min(from + 1, last);
      const part = progress - from;
      const blend = ease(part);

      if (progress !== position) {
        // The back panel leads. The smaller surfaces take separate arcs into their next positions.
        const amounts = outlines.map((_, i) => ease(clamp((part - i * .075) / .85, 0, 1)));
        const surfaces = PROCESS_SURFACES[from].map((surface, i) => {
          const amount = amounts[i];
          const shape = surface.map((value, j) => value + (PROCESS_SURFACES[to][i][j] - value) * amount);
          shape[1] += (lifts[from]?.[i] ?? 0) * 4 * amount * (1 - amount);
          return shape;
        });
        outlines.forEach((outline, i) => {
          attributes.forEach((attr, j) => outline.setAttribute(attr, surfaces[i][j].toFixed(2)));
        });
        const weight = (scene: number, amount: number) => scene === from ? 1 - amount : scene === to ? amount : 0;
        details.forEach(({element, scene, surface}) => {
          const opacity = weight(scene, amounts[surface]);
          element.style.opacity = String(opacity);
          if (!opacity) return;
          const [x, y, w, h] = surfaces[surface];
          const [, , sourceW, sourceH] = PROCESS_SURFACES[scene][surface];
          element.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(w / sourceW).toFixed(4)} ${(h / sourceH).toFixed(4)})`);
        });
        support.forEach(element => { element.style.opacity = String(weight(Number(element.dataset.processSupport), blend)); });
        drawing.style.setProperty('--process-position', progress.toFixed(4));
      }

      const route = processTrace(from, to, blend, travelled);
      guide.setAttribute('d', route.guide);
      trace.setAttribute('d', route.trace);
      marker.setAttribute('transform', `translate(${route.marker[0].toFixed(2)} ${route.marker[1].toFixed(2)})`);
    };

    const tick = (now: number) => {
      frame = 0;
      if (needsRead) {
        // Each step gets a still hold, with a short shared stretch around its leading edge.
        target = boundaries.reduce((progress, row) => {
          const distance = line - row.getBoundingClientRect().top;
          return progress + clamp((distance + span) / (2 * span), 0, 1);
        }, 0);
        const top = first.getBoundingClientRect().top;
        const distance = final.getBoundingClientRect().top - top + span * 2;
        routeTarget = clamp((line + span - top) / distance, 0, 1);
        needsRead = false;
      }

      const destination = reduced ? Math.round(target) : target;
      const routeDestination = reduced ? destination / last : routeTarget;
      const elapsed = time ? Math.min(now - time, 48) : 1000 / 60;
      const damping = Math.exp(-elapsed / 44);
      const approach = (current: number | null, goal: number) => {
        const delta = current === null || reduced ? 0 : (current - goal) * damping;
        return Math.abs(delta) < .001 ? goal : goal + delta;
      };
      const progress = approach(position, destination);
      const travelled = approach(traced, routeDestination);
      const settled = progress === destination && travelled === routeDestination;
      if (progress !== position || travelled !== traced) paint(progress, travelled);
      position = progress;
      traced = travelled;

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
      span = pinnedAboveText ? clamp(height * .06, 32, 52) : clamp(height * .088, 40, 75);
      queue();
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      time = 0;
      position = null;
      traced = null;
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
