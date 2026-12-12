'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '@/lib/useReducedMotion';
import styles from './CaseMedia.module.css';

export function PhoneGallery({ children }: { children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState({ canGoBack: false, canGoForward: false });

  useEffect(() => {
    const list = row.current!;
    const update = () => {
      const end = list.scrollWidth - list.clientWidth;
      const canGoBack = list.scrollLeft > 1;
      const canGoForward = list.scrollLeft < end - 1;
      setPosition((p) => p.canGoBack === canGoBack && p.canGoForward === canGoForward
        ? p : { canGoBack, canGoForward });
    };
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener('scroll', update, { passive: true });
    return () => {
      list.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, []);

  function move(direction: number) {
    const list = row.current!;
    const lefts = Array.from(list.children, (child) => child.getBoundingClientRect().left);
    const last = list.scrollWidth - list.clientWidth;
    const stops = lefts.map((left) => Math.min(last, left - lefts[0]));
    if (direction < 0) stops.reverse();
    const left = stops.find((stop) => (stop - list.scrollLeft) * direction > 1);
    if (left !== undefined) list.scrollTo({ left, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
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
