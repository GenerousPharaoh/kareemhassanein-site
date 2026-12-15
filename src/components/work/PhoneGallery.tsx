'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './CaseMedia.module.css';

export function PhoneGallery({ children }: { children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState({ canGoBack: false, canGoForward: false });

  // During a smooth snap another tap should step from the requested screen,
  // even if the browser hasn't painted the first frame of the scroll yet.
  const destination = useRef<number | null>(null);
  const frame = useRef(0);
  const deadline = useRef(0);
  const velocity = useRef(0);
  const update = useCallback(() => {
    const list = row.current!;
    const end = list.scrollWidth - list.clientWidth;
    const left = destination.current ?? list.scrollLeft;
    const canGoBack = left > 1;
    const canGoForward = left < end - 1;
    setPosition((p) => p.canGoBack === canGoBack && p.canGoForward === canGoForward
      ? p : { canGoBack, canGoForward });
  }, []);

  useEffect(() => {
    const list = row.current!;
    const cancel = () => {
      cancelAnimationFrame(frame.current);
      window.clearTimeout(deadline.current);
      velocity.current = 0;
      destination.current = null;
      list.style.removeProperty('scroll-snap-type');
    };
    const reset = () => {
      cancel();
      update();
    };
    let width = list.clientWidth;
    const observer = new ResizeObserver(() => {
      if (list.clientWidth !== width) {
        width = list.clientWidth;
        reset();
      } else update();
    });
    observer.observe(list);
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    list.addEventListener('scroll', update, options);
    list.addEventListener('pointerdown', reset, options);
    list.addEventListener('wheel', reset, options);
    list.addEventListener('keydown', reset, options);
    return () => {
      cancel();
      events.abort();
      observer.disconnect();
    };
  }, [update]);

  function move(direction: number) {
    const list = row.current!;
    const lefts = Array.from(list.children, (child) => child.getBoundingClientRect().left);
    const last = list.scrollWidth - list.clientWidth;
    const stops = lefts.map((left) => Math.min(last, left - lefts[0]));
    if (direction < 0) stops.reverse();
    const from = destination.current ?? list.scrollLeft;
    const left = stops.find((stop) => (stop - from) * direction > 1);
    if (left === undefined) return;
    cancelAnimationFrame(frame.current);
    window.clearTimeout(deadline.current);
    const start = list.scrollLeft;
    const distance = left - start;
    const duration = Math.min(430, 245 + Math.abs(distance) * .24);
    // Carry the current speed into a second tap in the same direction.
    // Native touch scrolling and snapping resume on release or interruption.
    const slope = distance ? Math.min(2.5, Math.max(0, velocity.current * duration / distance)) : 0;
    const began = performance.now();
    destination.current = left;
    list.style.scrollSnapType = 'none';
    const finish = () => {
      cancelAnimationFrame(frame.current);
      window.clearTimeout(deadline.current);
      velocity.current = 0;
      destination.current = null;
      list.scrollLeft = left;
      list.style.removeProperty('scroll-snap-type');
      update();
    };
    if (prefersReducedMotion() || Math.abs(distance) < 2) return finish();
    const step = (now: number) => {
      const t = Math.max(0, (now - began) / duration);
      if (t >= 1 || prefersReducedMotion()) return finish();
      const u = 1 - t;
      velocity.current = distance * u * (6 * t + slope * (1 - 3 * t)) / duration;
      list.scrollLeft = start + distance * (t * t * (3 - 2 * t) + slope * t * u * u);
      frame.current = requestAnimationFrame(step);
    };
    // Finish on time even if a media decode has delayed the next paint.
    deadline.current = window.setTimeout(finish, duration + 25);
    frame.current = requestAnimationFrame(step);
    update();
  }

  return (
    <div className={styles.phones}>
      <div className={styles.phoneHead}>
        <h3 className={styles.subtitle}>Mobile</h3>
        {(position.canGoBack || position.canGoForward) && (
          <div className={styles.phoneControls}>
            <button type="button" aria-label="Previous screen" disabled={!position.canGoBack} onClick={() => move(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
            </button>
            <button type="button" aria-label="Next screen" disabled={!position.canGoForward} onClick={() => move(1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
            </button>
          </div>
        )}
      </div>
      <ul ref={row} data-phone-gallery className={styles.phoneRow} aria-label="Phone screens">
        {children}
      </ul>
    </div>
  );
}
