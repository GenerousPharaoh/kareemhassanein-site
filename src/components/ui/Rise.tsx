'use client';

import { useRef, type HTMLAttributes, type ReactNode } from 'react';
import { alreadyShown, getGsap, useGsap } from '@/lib/gsap';

type Props = {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'ul' | 'ol' | 'section';
  /** What comes up, when it is not the children: a selector inside the block. */
  items?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'children' | 'className'>;

/**
 * A block whose children come up one after another as it enters the screen: quick, once, and always
 * fully drawn (movement only, no fade). The element itself keeps its class and layout; only its
 * children move.
 */
export function Rise({ children, className, as: Tag = 'div', items, ...rest }: Props) {
  // One ref for whichever element this renders
  const root = useRef<HTMLDivElement & HTMLUListElement & HTMLOListElement & HTMLElement>(null);
  useGsap(root, ({ reduce }) => {
    if (reduce) return;
    const el = root.current!;
    if (alreadyShown(el)) return;
    getGsap().gsap.fromTo(
      items ? el.querySelectorAll(items) : el.children,
      { y: 24 },
      { y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.05, clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 90%', once: true } },
    );
  });
  return (
    <Tag ref={root} className={className} {...rest}>
      {children}
    </Tag>
  );
}
