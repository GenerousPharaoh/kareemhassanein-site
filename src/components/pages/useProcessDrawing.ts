'use client';

import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';

type Surface = readonly [x: number, y: number, width: number, height: number, radius: number];
type Movement = readonly [start: number, finish: number, lift: number, turn: number];

export const PROCESS_SURFACES: readonly Surface[][] = [
  [[32, 52, 102, 88, 14], [166, 50, 128, 108, 8], [302, 152, 106, 94, 14]],
  [[92, 46, 256, 54, 5], [92, 112, 256, 54, 5], [92, 178, 256, 54, 5]],
  [[38, 36, 318, 202, 10], [215, 86, 113, 122, 6], [300, 112, 94, 150, 13]],
  [[32, 111, 72, 72, 18], [178, 38, 84, 72, 10], [334, 111, 72, 72, 18]],
];

// The screen arrives under the smaller panels, while the Run cards peel away from it.
const movements: readonly Movement[][] = [
  [[0, .87, -16, -4], [.08, 1, 12, 3], [.14, .96, -12, 5]],
  [[0, .87, -12, -3], [.1, .94, -18, -4], [.18, 1, 14, 5]],
  [[.12, 1, 18, -3], [0, .84, -17, -5], [.06, .94, 8, 5]],
];

const attributes = ['x', 'y', 'width', 'height', 'rx'] as const;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const ease = (value: number) => value * value * (3 - 2 * value);
const phase = (value: number, start: number, finish: number) =>
  ease(clamp((value - start) / (finish - start), 0, 1));

/** The outlines stay on screen and carry both sets of details as they change shape. */
export function useProcessDrawing(root: RefObject<HTMLElement | null>, onStep: (step: number) => void) {
  useEffect(() => {
    const section = root.current;
    const drawing = section?.querySelector<HTMLElement>('[data-process-drawing]');
    if (!section || !drawing) return;

    const boundaries = [...section.querySelectorAll<HTMLElement>('[data-process-step]')].slice(1);
    const panels = [...drawing.querySelectorAll<SVGGElement>('[data-process-panel]')];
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
      const surfaces = PROCESS_SURFACES[from].map((surface, i) => {
        const [start, finish, lift, turn] = movements[from]?.[i] ?? [0, 1, 0, 0];
        const travel = clamp((part - start) / (finish - start), 0, 1);
        const blend = ease(travel);
        const arc = 16 * travel ** 2 * (1 - travel) ** 2;
        const next = PROCESS_SURFACES[to][i];
        const [x, y, w, h, radius] = surface.map((value, j) => value + (next[j] - value) * blend);
        const raised = y + lift * arc;
        const geometry = [x, raised, w, h, radius];

        attributes.forEach((attr, j) => outlines[i].setAttribute(attr, geometry[j].toFixed(2)));
        panels[i].setAttribute('transform', `rotate(${(turn * arc).toFixed(3)} ${(x + w / 2).toFixed(2)} ${(raised + h / 2).toFixed(2)})`);

        // Hand the ink over during the middle of each panel's move. Both drawings
        // stay inside their host panel and the amount of foreground ink stays balanced.
        return { x, y: raised, w, h, travel, ink: phase(travel, .36, .65) };
      });
      details.forEach(({ element, scene, surface }) => {
        const { x, y, w, h, travel, ink } = surfaces[surface];
        const opacity = scene === from ? 1 - ink : scene === to ? ink : 0;
        element.style.opacity = String(opacity);
        if (!opacity) return;
        element.style.setProperty('--trace-reveal', String(scene === from ? 1 : phase(travel, .47, .91)));
        const [, , sourceW, sourceH] = PROCESS_SURFACES[scene][surface];
        element.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(w / sourceW).toFixed(4)} ${(h / sourceH).toFixed(4)})`);
      });
      support.forEach(element => {
        const scene = Number(element.dataset.processSupport);
        const opacity = scene === from ? 1 - phase(part, .06, .54) : scene === to ? phase(part, .38, .91) : 0;
        element.style.opacity = String(opacity);
        element.style.setProperty('--trace-reveal', String(scene === from ? 1 : phase(part, .3, 1)));
      });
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
      const narrow = innerWidth < 900;
      const pinnedAboveText = narrow && style.position === 'sticky';
      const bottom = (parseFloat(style.top) || 0) + drawing.offsetHeight;
      line = pinnedAboveText
        ? Math.min(height - 50, bottom + clamp((height - bottom) * .23, 54, 108))
        : narrow ? clamp(height * .32, 144, 205) : clamp(height * .46, 150, 350);
      span = narrow ? clamp(height * .067, 34, 55) : clamp(height * .1, 48, 85);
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
    resize.observe(drawing);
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
