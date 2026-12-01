'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { prefersReducedMotion, useReducedMotion } from '@/lib/useReducedMotion';
import styles from './CaseStack.module.css';

/** Each case holds in place as the next scrolls over it. */
export function CaseStack({ children, className = '' }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const list = root.current;
    if (!list || reduce || prefersReducedMotion()) return;

    const items = [...list.querySelectorAll<HTMLElement>(':scope > li')];
    const header = document.querySelector<HTMLElement>('body > header');
    const filter = list.closest<HTMLElement>('[data-filter]');
    let currentFilter = filter?.dataset.filter;
    const place = () => {
      const headerHeight = (header?.offsetHeight ?? 64) + 16;
      const heights = items.map((item) => item.offsetHeight);
      list.toggleAttribute('data-stacking', heights.filter(Boolean).length > 1);
      items.forEach((item, i) => {
        const stop = Math.min(headerHeight, window.innerHeight - heights[i] - 16);
        item.style.setProperty('--stop', `${stop}px`);
      });
    };
    place();

    const observer = new MutationObserver(() => {
      // WorkFilter briefly changes this attribute to measure the incoming layout.
      if (filter?.dataset.filter === currentFilter) return;
      currentFilter = filter?.dataset.filter;
      place();
    });
    if (filter) observer.observe(filter, { attributes: true, attributeFilter: ['data-filter'] });

    window.addEventListener('resize', place);
    window.addEventListener('content-resized', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('content-resized', place);
      list.removeAttribute('data-stacking');
      items.forEach((item) => item.style.removeProperty('--stop'));
    };
  }, [reduce]);

  return (
    <ul ref={root} className={`${styles.stack} ${className}`}>
      {children}
    </ul>
  );
}
