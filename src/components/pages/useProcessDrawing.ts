'use client';

import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { drawingAt, erase, penProgress, type Part } from './processScene';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Each anchor lands on a complete drawing. Keep a short hold on either
 * side of it so the reader can scroll a little without leaving the scene. */
function positionAt(y: number, stops: number[], approach: number) {
  if (y < stops[0]) return -clamp((stops[0] - y) / approach);
  const next = stops.findIndex(stop => stop > y);
  if (next === -1) return stops.length - 1;
  const fraction = (y - stops[next - 1]) / (stops[next] - stops[next - 1]);
  return next - 1 + clamp((fraction - .09) / .78);
}

export function useProcessDrawing(root: RefObject<HTMLElement | null>, onTopic: (topic: number) => void) {
  useEffect(() => {
    const section = root.current;
    const drawing = section?.querySelector<HTMLElement>('[data-process-drawing]');
    if (!section || !drawing) return;

    const rows = [...section.querySelectorAll<HTMLElement>('[data-process-step]')];
    const parts = [...drawing.querySelectorAll<SVGGElement>('[data-part]')].map(element => ({
      element, key: element.dataset.part as Part,
    }));
    const mark = drawing.querySelector<SVGPathElement>('[data-mark]');
    if (!mark) return;
    const length = mark.getTotalLength();
    const end = mark.getPointAtLength(length);
    let previous: ReturnType<typeof drawingAt> | undefined;
    let gutter = 0;
    let stops: number[] = [];
    let approach = 0;
    let active = 0;
    let visible = false;
    let reduced = prefersReducedMotion();
    let frame = 0;
    let time = 0;
    let position: number | undefined;

    const paint = (t: number) => {
      const progress = penProgress(t);
      const tip = progress === 1 ? end : progress ? mark.getPointAtLength(progress * length) : undefined;
      const transforms = drawingAt(t, tip, gutter);
      for (const { element, key } of parts) {
        if (previous?.[key] !== transforms[key]) element.setAttribute('transform', transforms[key]);
      }
      previous = transforms;
      const offset = String(1 - progress - erase(t));
      if (mark.getAttribute('stroke-dashoffset') !== offset) mark.setAttribute('stroke-dashoffset', offset);
      drawing.style.setProperty('--process-position', String(Math.max(0, t)));
      const topic = Math.max(0, Math.round(t));
      if (active !== topic) {
        active = topic;
        onTopic(topic);
      }
    };

    const tick = (now: number) => {
      frame = 0;
      const target = positionAt(window.scrollY, stops, approach);
      const elapsed = time ? now - time : 16;
      const next = reduced ? Math.max(0, Math.round(target))
        : position === undefined ? target : target + (position - target) * Math.exp(-elapsed / 58);
      const moving = !reduced && Math.abs(next - target) > .001;
      const t = moving || reduced ? next : target;
      if (position !== t) paint(t);
      position = t;
      time = moving ? now : 0;
      if (moving) frame = requestAnimationFrame(tick);
    };

    const queue = () => {
      if (visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      // A wide SVG shows more than its viewBox. Carry each departing object
      // all the way past that extra space, measured in drawing units.
      const art = mark.ownerSVGElement;
      if (art && art.clientHeight) {
        const extra = Math.max(0, (art.clientWidth * 480 / art.clientHeight - 720) / 2);
        if (gutter !== extra) position = undefined;
        gutter = extra;
      }
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(rows[0]).scrollMarginTop);
      stops = rows.map(row => row.getBoundingClientRect().top + window.scrollY - padding - margin);
      approach = Math.max(160, drawing.offsetHeight * .85);
      queue();
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = time = 0;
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
      queue();
    });
    const visibility = () => { if (document.hidden) stop(); else measure(); };

    observer.observe(drawing);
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
