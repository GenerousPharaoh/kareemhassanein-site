'use client';

import { useLayoutEffect, useRef } from 'react';
import { Mark } from '@/components/site/Mark';
import { SITE } from '@/content/site';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import s from './Home.module.css';

export function Masthead() {
  const title = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const name = title.current!;
    const home = document.querySelector<HTMLElement>('header[data-home] [data-home-link]');
    const nav = home?.parentElement?.querySelector('nav');
    const slot = home?.querySelector<HTMLElement>('[data-logo-slot]');
    if (!home || !slot || !nav) return;

    // Keep one name in view. The header draws it at the masthead's full size
    // first, then fits it beside the navigation as the work reaches the top.
    let width = 0, distance = 0, end = 1, small = 0;
    let previous = -1;
    const scroll = () => {
      const y = Math.max(0, window.scrollY);
      const t = prefersReducedMotion() ? Number(y >= end) : Math.min(1, y / end);
      if (previous === t) return;
      previous = t;
      const remaining = 1 - t;
      const size = Math.max(0, 1 - t * 1.68);
      const moving = t > 0 && t < 1;
      name.toggleAttribute('data-docked', t > 0);
      home.toggleAttribute('data-moving', moving);
      home.toggleAttribute('data-at-top', t === 0);
      nav.style.setProperty('--offset', String(-size));
      if (moving) {
        // Clear the buttons before crossing the bottom edge of the header.
        const lift = Math.min(40, distance * .8) * t * remaining;
        home.style.setProperty('--flight', `translateY(${distance * remaining + lift}px)`);
        home.style.setProperty('--flying-width', `${width * size ** 1.32 + small}px`);
      }
    };
    const measure = () => {
      const box = name.getBoundingClientRect();
      const anchor = home.getBoundingClientRect();
      const bar = home.closest('header')!;
      small = slot.clientWidth;
      width = box.width - small;
      distance = box.top + window.scrollY - (anchor.top - bar.getBoundingClientRect().top) - (anchor.height - slot.clientHeight) / 2;
      end = Math.max(1, box.bottom + window.scrollY - bar.offsetHeight);
      previous = -1;
      scroll();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(name);
    resize.observe(slot);
    const unsubscribe = subscribeMotionPreference(measure);
    window.addEventListener('scroll', scroll, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      unsubscribe();
      window.removeEventListener('scroll', scroll);
      nav.style.removeProperty('--offset');
      home.removeAttribute('data-at-top');
      home.removeAttribute('data-moving');
      home.style.removeProperty('--flight');
      home.style.removeProperty('--flying-width');
    };
  }, []);

  return (
    <div className={s.mast}>
      <h1 id="hero-title" ref={title} className={s.name} data-hero-name><Mark /></h1>
      <p className={s.line}>{SITE.heroLine}</p>
    </div>
  );
}
