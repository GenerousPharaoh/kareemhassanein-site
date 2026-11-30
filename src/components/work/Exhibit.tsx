'use client';

import { useRef, type ReactNode } from 'react';
import { alreadyShown, getGsap, useGsap } from '@/lib/gsap';

/**
 * A screen rises into place as it enters the viewport, or with arrive (a page's first screen) as the
 * page opens. It is always fully drawn; only its position changes.
 */
export function Exhibit({ children, className, arrive = false }: { children: ReactNode; className?: string; arrive?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useGsap(root, ({ reduce }) => {
    if (reduce) return;
    const { gsap } = getGsap();
    const wrap = root.current;
    const target = wrap?.querySelector('[data-exhibit]');
    if (!wrap || !target) return;
    // The arrival of a page's first screen is a CSS animation that starts with the first frame
    // (globals.css), so the screen is never drawn at rest and then moved once the scripts start.
    if (arrive || alreadyShown(wrap)) return;
    // Flat movement only: the screen stays sharp, and whatever plays inside it is not re-drawn at an angle.
    gsap.fromTo(
      target,
      { y: 40 },
      { y: 0, duration: 0.7, ease: 'expo.out', scrollTrigger: { trigger: wrap, start: 'top 92%', once: true } },
    );
  });
  return <div ref={root} className={className} data-exhibit-arrive={arrive || undefined}>{children}</div>;
}
