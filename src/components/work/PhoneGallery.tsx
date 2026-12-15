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
  const update = useCallback(() => {
    const list = row.current!;
    const end = list.scrollWidth - list.clientWidth;
    if (destination.current !== null && Math.abs(list.scrollLeft - destination.current) <= 1) {
      destination.current = null;
    }
    const left = destination.current ?? list.scrollLeft;
    const canGoBack = left > 1;
    const canGoForward = left < end - 1;
    setPosition((p) => p.canGoBack === canGoBack && p.canGoForward === canGoForward
      ? p : { canGoBack, canGoForward });
  }, []);

  useEffect(() => {
    const list = row.current!;
    const reset = () => {
      destination.current = null;
      update();
    };
    const observer = new ResizeObserver(reset);
    observer.observe(list);
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    list.addEventListener('scroll', update, options);
    list.addEventListener('pointerdown', reset, options);
    list.addEventListener('wheel', reset, options);
    list.addEventListener('keydown', reset, options);
    return () => {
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
    destination.current = left;
    list.scrollTo({ left, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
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
      <ul ref={row} className={styles.phoneRow} aria-label="Phone screens">
        {children}
      </ul>
    </div>
  );
}
