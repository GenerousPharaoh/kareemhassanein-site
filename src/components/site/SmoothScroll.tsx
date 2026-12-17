'use client';

import type Lenis from 'lenis';
import { useEffect } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { pushSection, remember } from './history';

let instance: Lenis | null = null;
let journey: ((top: number) => void) | null = null;

/** The running Lenis instance, when weighted scrolling is on (desktop pointers, motion allowed). */
export const getLenis = () => instance;

/** Travel to a position on the same page the way a section link does (Back and Forward between sections). */
export function travelTo(top: number) {
  if (journey) journey(top);
  else window.scrollTo({ top, behavior: 'instant' });
}

/** Smooth desktop wheel input only while it has momentum. Touch, keyboard and
 * browser restoration stay native. No idle animation loop on reading pages. */
export function SmoothScroll() {
  // Scrolling moves the page under a resting pointer. Until the pointer itself moves again, html carries
  // data-scrolling and every hover style holds back (each :hover rule in the stylesheets is written
  // under :where(html:not([data-scrolling])), so nothing lights up by itself when the page stops).
  // While the page is actually moving, html also carries data-scroll-moving, cleared a moment after the
  // last scroll event: a pointer that moves during the glide does not bring hover back, only one that
  // moves once the page is at rest.
  useEffect(() => {
    const root = document.documentElement;
    let settle = 0;
    const onScroll = () => {
      if (!root.hasAttribute('data-scrolling')) root.setAttribute('data-scrolling', '');
      if (!root.hasAttribute('data-scroll-moving')) root.setAttribute('data-scroll-moving', '');
      window.clearTimeout(settle);
      settle = window.setTimeout(() => root.removeAttribute('data-scroll-moving'), 160);
    };
    const onMove = (e: PointerEvent) => {
      // Only once the page is at rest: moving the mouse while it still glides must not turn hover on
      // and off with every scroll event
      if ((e.movementX || e.movementY) && root.hasAttribute('data-scrolling') && !root.hasAttribute('data-scroll-moving')) root.removeAttribute('data-scrolling');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      root.removeAttribute('data-scrolling');
      root.removeAttribute('data-scroll-moving');
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    let lenis: Lenis | null = null;
    let frame = 0;
    let disposed = false;
    const enabled = () => !disposed && query.matches && !prefersReducedMotion();
    const tick = () => {
      frame = 0;
      if (lenis?.isScrolling !== 'smooth') return;
      lenis.raf(performance.now());
      if (lenis.isScrolling === 'smooth') frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!lenis || frame) return;
      // Reset elapsed time before Lenis applies the first wheel delta after a pause.
      lenis.raf(performance.now());
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lenis?.destroy();
      lenis = null;
      instance = null;
    };
    const sync = () => {
      if (!enabled()) return stop();
      if (lenis) return;
      void import('lenis').then(({ default: Lenis }) => {
        if (lenis || !enabled()) return;
        lenis = new Lenis({ lerp: 0.105, stopInertiaOnNavigate: true });
        instance = lenis;
        if (document.documentElement.style.overflow === 'hidden') lenis.stop();
        lenis.on('virtual-scroll', wake);
      }).catch(() => { /* Native wheel scrolling remains available. */ });
    };

    // One interruptible scroll for mouse, keyboard and touch. Native anchor jumps
    // and Lenis's automatic anchor handler would otherwise both move the page.
    let cancelJourney: (() => void) | undefined;
    const glide = (section: HTMLElement) => {
      const root = document.documentElement;
      const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const top = window.scrollY + section.getBoundingClientRect().top - padding - margin;
      const destination = Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
      if (prefersReducedMotion() || section.id === 'main' || Math.abs(destination - window.scrollY) < 32) {
        window.scrollTo({ top: destination, behavior: 'instant' });
        return;
      }
      glideTo(destination, section);
    };
    function glideTo(top: number, section?: HTMLElement) {
      cancelJourney?.();
      lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
      const root = document.documentElement;
      const destination = Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
      const from = window.scrollY;
      const distance = destination - from;
      if (prefersReducedMotion() || Math.abs(distance) < 32) {
        window.scrollTo({ top: destination, behavior: 'instant' });
        return;
      }
      const duration = Math.min(840, 280 + Math.abs(distance) * 0.65);
      const start = performance.now();
      const events = new AbortController();
      let frame = 0;
      const cancel = () => {
        cancelAnimationFrame(frame);
        events.abort();
        cancelJourney = undefined;
      };
      cancelJourney = cancel;
      // After this task: a glide started by Back or Forward would otherwise be cancelled by the
      // same popstate, since its later listeners include ones added while it is dispatched.
      const listen = window.setTimeout(() => {
        for (const event of ['pointerdown', 'wheel', 'keydown', 'popstate', 'orientationchange', 'route-start']) {
          window.addEventListener(event, cancel, { passive: true, signal: events.signal });
        }
      });
      events.signal.addEventListener('abort', () => window.clearTimeout(listen));
      const step = (now: number) => {
        if ((section && !section.isConnected) || prefersReducedMotion()) return cancel();
        const t = Math.max(0, Math.min(1, (now - start) / duration));
        window.scrollTo({ top: from + distance * t * t * (3 - 2 * t), behavior: 'instant' });
        if (t < 1) frame = requestAnimationFrame(step);
        else cancel();
      };
      frame = requestAnimationFrame(step);
    }

    // Give keyboard users the next Tab stop at the destination, even for
    // headings that are normally outside the tab order.
    const focusSection = (section: HTMLElement) => {
      const target = section === document.body
        ? document.querySelector<HTMLElement>('[data-home-link]')
        : section.querySelector<HTMLElement>('h1, h2, h3') ?? section;
      if (!target) return;
      if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) {
        target.tabIndex = -1;
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
      target.focus({ preventScroll: true });
    };

    const syncAnchor = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
      const section = document.getElementById(url.hash.slice(1));
      if (!section) return;

      event.preventDefault();
      cancelJourney?.();
      // Stop any remaining wheel momentum before measuring the new destination.
      lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
      if (link.hasAttribute('data-open-included')) {
        const details = section.querySelector<HTMLDetailsElement>('details[data-disclosure]');
        if (details && !details.open) details.open = true;
      }
      // Preserve Next's route state when going Back through section links. The new entry gets
      // its own key, so Back can return to the position this one was left at.
      if (location.hash !== url.hash) {
        remember();
        pushSection(url.hash);
      }
      focusSection(section);
      glide(section);
    };

    // Recalculate reading distances once an expanding section has settled.
    const main = document.getElementById('main');
    let height = main?.getBoundingClientRect().height ?? 0;
    let resizeTimer = 0;
    const refresh = () => {
      if (document.documentElement.hasAttribute('data-route-changing')) {
        resizeTimer = window.setTimeout(refresh, 120);
        return;
      }
      lenis?.resize();
      window.dispatchEvent(new Event('content-resized'));
    };
    const observer = new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.height - height) < 1) return;
      height = entry.contentRect.height;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refresh, 180);
    });
    if (main) observer.observe(main);

    journey = glideTo;
    sync();
    query.addEventListener('change', sync);
    const unsubscribePreference = subscribeMotionPreference(sync);
    document.addEventListener('click', syncAnchor, true);
    return () => {
      disposed = true;
      if (journey === glideTo) journey = null;
      query.removeEventListener('change', sync);
      unsubscribePreference();
      cancelJourney?.();
      document.removeEventListener('click', syncAnchor, true);
      observer.disconnect();
      window.clearTimeout(resizeTimer);
      stop();
    };
  }, []);

  return null;
}
