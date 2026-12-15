'use client';

import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';

export type Surface = readonly [x: number, y: number, width: number, height: number, radius: number];
type Movement = readonly [start: number, finish: number, lift: number, turn: number];

/**
 * Three persistent architectural plates across a 560 x 340 stage:
 *  0: Planning     - Audit card (left) + Ranked fixed-price priorities (top-right & bottom-right)
 *  1: Design       - Layout option A (top-left) & chosen option B (bottom-left) + Live working preview (right)
 *  2: Revisions    - Reworked focal module docked inside Desktop preview (left) + Synchronised Phone preview (right)
 *  3: After launch - Verified conversions (top-left) & Attribution (bottom-left) + Growth curve ledger (right)
 */
export const PROCESS_SURFACES: readonly Surface[][] = [
  [
    [34, 54, 164, 232, 14],
    [222, 54, 304, 114, 13],
    [222, 182, 304, 104, 13],
  ],
  [
    [34, 44, 114, 118, 11],
    [172, 36, 354, 268, 15],
    [34, 178, 114, 118, 11],
  ],
  [
    [52, 92, 292, 90, 10],
    [32, 42, 332, 256, 14],
    [390, 42, 138, 256, 22],
  ],
  [
    [34, 44, 158, 118, 13],
    [212, 44, 314, 252, 15],
    [34, 178, 158, 118, 13],
  ],
];

// Staggered travel windows, vertical arc lift and banking angle per transition (0->1, 1->2, 2->3).
const movements: readonly Movement[][] = [
  [
    [0.0, 0.86, -14, -3.4],
    [0.08, 0.96, 10, 2.1],
    [0.14, 1.0, 16, 3.8],
  ],
  [
    [0.12, 0.96, -22, 3.6],
    [0.0, 0.86, 8, -1.7],
    [0.06, 1.0, -18, -4.2],
  ],
  [
    [0.0, 0.86, -16, -3.1],
    [0.1, 0.98, 12, 1.9],
    [0.06, 0.94, 16, 4.0],
  ],
];

const attributes = ['x', 'y', 'width', 'height', 'rx'] as const;
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const ease = (value: number) => value * value * (3 - 2 * value);
const phase = (value: number, start: number, finish: number) =>
  ease(clamp((value - start) / (finish - start)));

function positionAt(y: number, stops: number[]) {
  if (!stops.length || y <= stops[0]) return 0;
  const next = stops.findIndex((stop) => stop > y);
  if (next === -1) return stops.length - 1;
  const span = Math.max(1, stops[next] - stops[next - 1]);
  const fraction = (y - stops[next - 1]) / span;
  return next - 1 + clamp((fraction - 0.08) / 0.84);
}

export function useProcessDrawing(root: RefObject<HTMLElement | null>, onTopic: (topic: number) => void) {
  useEffect(() => {
    const section = root.current;
    const drawing = section?.querySelector<HTMLElement>('[data-process-drawing]');
    if (!section || !drawing) return;

    const rows = [...section.querySelectorAll<HTMLElement>('[data-process-step]')];
    const byIndex = <T extends Element>(selector: string, attr: string) => {
      const map: Array<T | undefined> = [];
      for (const el of drawing.querySelectorAll<T>(selector)) {
        map[Number(el.getAttribute(attr))] = el;
      }
      return map;
    };
    const panels = byIndex<SVGGElement>('[data-process-panel]', 'data-process-panel');
    const outlines = byIndex<SVGRectElement>('[data-process-surface]', 'data-process-surface');
    const rims = byIndex<SVGRectElement>('[data-process-rim]', 'data-process-rim');
    const shadows = byIndex<SVGRectElement>('[data-process-shadow]', 'data-process-shadow');
    const clips = byIndex<SVGRectElement>('[data-process-clip]', 'data-process-clip');
    const details = [...drawing.querySelectorAll<SVGGElement>('[data-process-detail]')].map((element) => ({
      element,
      scene: Number(element.dataset.scene),
      surface: Number(element.dataset.processDetail),
    }));
    const support = [...drawing.querySelectorAll<SVGElement>('[data-process-support]')];
    const last = PROCESS_SURFACES.length - 1;

    let stops: number[] = [];
    let active = 0;
    let visible = false;
    let reduced = prefersReducedMotion();
    let frame = 0;
    let time = 0;
    let position: number | undefined;

    // In step 2 (Revisions), Surface 0 docks inside Surface 1 (the desktop preview),
    // so Surface 0 stays painted above Surface 1 throughout the sequence.
    const paint = (progress: number) => {
      const clamped = clamp(progress, 0, last);
      const from = Math.min(Math.floor(clamped), last - 1);
      const to = Math.min(from + 1, last);
      const part = clamped - from;

      // Docked elevation: when Surface 0 rests inside Surface 1 in Revisions (step 2), keep a subtle contact shadow.
      const dockedFactor =
        from === 1 ? phase(part, 0.55, 1) : from === 2 ? 1 - phase(part, 0, 0.45) : 0;

      const surfaces = PROCESS_SURFACES[from].map((surface, i) => {
        const [start, finish, lift, turn] = movements[from]?.[i] ?? [0, 1, 0, 0];
        const travel = clamp((part - start) / (finish - start));
        const blend = ease(travel);
        const arc = 16 * travel * travel * (1 - travel) * (1 - travel);
        const next = PROCESS_SURFACES[to][i];
        const [x, y, w, h, radius] = surface.map((value, j) => value + (next[j] - value) * blend);
        const raised = y + lift * arc;
        const geometry = [x, raised, w, h, radius];

        const shadowDrop = (i === 0 ? 8 - 3.5 * dockedFactor : 8) + arc * 11;
        const shadowShiftX = arc * (turn >= 0 ? 2.6 : -2.6);
        const shadowOpacity = (i === 0 ? 0.3 - 0.14 * dockedFactor : 0.32) - arc * 0.08;

        attributes.forEach((attr, j) => {
          const val = geometry[j].toFixed(2);
          outlines[i]?.setAttribute(attr, val);
          clips[i]?.setAttribute(attr, val);
          if (shadows[i]) {
            const sVal =
              j === 0
                ? (x + shadowShiftX).toFixed(2)
                : j === 1
                  ? (raised + shadowDrop).toFixed(2)
                  : val;
            shadows[i].setAttribute(attr, sVal);
          }
        });
        if (shadows[i]) {
          shadows[i].setAttribute('opacity', shadowOpacity.toFixed(3));
        }
        if (rims[i]) {
          rims[i].setAttribute('x', (x + 1.25).toFixed(2));
          rims[i].setAttribute('y', (raised + 1.25).toFixed(2));
          rims[i].setAttribute('width', Math.max(0, w - 2.5).toFixed(2));
          rims[i].setAttribute('height', Math.max(0, h - 2.5).toFixed(2));
          rims[i].setAttribute('rx', Math.max(1, radius - 1.2).toFixed(2));
        }

        const cx = x + w / 2;
        const cy = raised + h / 2;
        panels[i]?.setAttribute('transform', `rotate(${(turn * arc).toFixed(3)} ${cx.toFixed(2)} ${cy.toFixed(2)})`);

        return { x, y: raised, w, h, cx, cy, travel, ink: phase(travel, 0.34, 0.66) };
      });

      details.forEach(({ element, scene, surface }) => {
        const { cx, cy, travel, ink } = surfaces[surface];
        const opacity = from === to ? (scene === from ? 1 : 0) : scene === from ? 1 - ink : scene === to ? ink : 0;
        element.style.opacity = opacity.toFixed(3);
        if (opacity <= 0.001) return;

        const reveal = scene === from ? 1 : phase(travel, 0.42, 0.94);
        element.style.setProperty('--trace-reveal', reveal.toFixed(3));

        // Uniform 1:1 coordinate framing centered on the host panel so circles and strokes never warp.
        const [, , sourceW, sourceH] = PROCESS_SURFACES[scene][surface];
        const settle = scene === from ? 1 - 0.04 * ink : 0.96 + 0.04 * ink;
        const tx = cx - (sourceW * settle) / 2;
        const ty = cy - (sourceH * settle) / 2;
        element.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${settle.toFixed(4)})`);
      });

      support.forEach((element) => {
        const scene = Number(element.dataset.processSupport);
        const opacity =
          from === to
            ? scene === from
              ? 1
              : 0
            : scene === from
              ? 1 - phase(part, 0.06, 0.5)
              : scene === to
                ? phase(part, 0.42, 0.92)
                : 0;
        element.style.opacity = opacity.toFixed(3);
        element.style.setProperty('--trace-reveal', (scene === from ? 1 : phase(part, 0.3, 0.96)).toFixed(3));
      });

      drawing.style.setProperty('--process-position', clamped.toFixed(4));
      const topic = Math.max(0, Math.min(last, Math.round(clamped)));
      if (active !== topic) {
        active = topic;
        onTopic(topic);
      }
    };

    const tick = (now: number) => {
      frame = 0;
      const rawTarget = positionAt(window.scrollY, stops);
      const target = reduced ? Math.round(rawTarget) : rawTarget;
      const elapsed = time ? Math.min(now - time, 48) : 16;
      const next =
        reduced || position === undefined
          ? target
          : target + (position - target) * Math.exp(-elapsed / 48);
      const moving = !reduced && Math.abs(next - target) > 0.0015;
      const t = moving ? next : target;
      if (position !== t) paint(t);
      position = t;
      time = moving ? now : 0;
      if (moving) frame = requestAnimationFrame(tick);
    };

    const queue = () => {
      if (visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      if (!rows.length) return;
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(rows[0]).scrollMarginTop) || 0;
      stops = rows.map((row) => row.getBoundingClientRect().top + window.scrollY - padding - margin);
      position = undefined;
      queue();
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      time = 0;
      position = undefined;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) measure();
      else stop();
    });
    const resize = new ResizeObserver(measure);
    const unsubscribe = subscribeMotionPreference(() => {
      reduced = prefersReducedMotion();
      position = undefined;
      queue();
    });
    const visibility = () => {
      if (document.hidden) stop();
      else measure();
    };

    observer.observe(section);
    resize.observe(section);
    resize.observe(drawing);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', visibility);

    return () => {
      observer.disconnect();
      resize.disconnect();
      unsubscribe();
      stop();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [root, onTopic]);
}
