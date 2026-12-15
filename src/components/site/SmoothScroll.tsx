'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';
import { getGsap } from '@/lib/gsap';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';

let instance: Lenis | null = null;

/** The running Lenis instance, when weighted scrolling is on (desktop pointers, motion allowed). */
export const getLenis = () => instance;

/**
 * Weighted, eased scrolling for mouse wheels and trackpads, on the same clock as GSAP so every
 * scroll-linked scene moves in step with it. Touch screens and reduced motion keep native scrolling.
 * Lenis follows native scroll changes (Next's scroll restoration, the keyboard, find-in-page) on its own.
 */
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
    const { gsap, ScrollTrigger } = getGsap();
    const tick = (time: number) => lenis?.raf(time * 1000);

    const start = () => {
      if (lenis) return;
      lenis = new Lenis({ lerp: 0.105, anchors: true, stopInertiaOnNavigate: true });
      instance = lenis;
      if (document.documentElement.style.overflow === 'hidden') lenis.stop();
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };
    const stop = () => {
      if (!lenis) return;
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenis = null;
      instance = null;
    };
    const sync = () => (query.matches && !prefersReducedMotion() ? start() : stop());

    // Keep section jumps in step with the illustrations. A gesture
    // cancels the move immediately. Finger scrolling itself stays native.
    const journey = { duration: .84, easing: (t: number) => t * t * (3 - 2 * t) };
    let cancelJourney: (() => void) | undefined;
    const glide = (section: HTMLElement) => {
      const from = window.scrollY;
      // Match native anchor navigation and Lenis, including space for sticky artwork.
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const distance = section.getBoundingClientRect().top - padding - margin;
      if (prefersReducedMotion() || Math.abs(distance) < 32) {
        section.scrollIntoView({ behavior: 'instant' });
        return;
      }
      const start = performance.now();
      const events = new AbortController();
      let frame = 0;
      const cancel = () => {
        cancelAnimationFrame(frame);
        events.abort();
        cancelJourney = undefined;
      };
      cancelJourney = cancel;
      for (const event of ['pointerdown', 'wheel', 'keydown', 'popstate', 'orientationchange']) {
        window.addEventListener(event, cancel, { passive: true, signal: events.signal });
      }
      const step = (now: number) => {
        if (!section.isConnected || prefersReducedMotion()) return cancel();
        const t = Math.max(0, Math.min(1, (now - start) / (journey.duration * 1000)));
        window.scrollTo({ top: from + distance * journey.easing(t), behavior: 'instant' });
        if (t < 1) frame = requestAnimationFrame(step);
        else cancel();
      };
      frame = requestAnimationFrame(step);
    };

    // Keyboard focus and browser scrolling can move the page between animation frames.
    // Read that position before Lenis measures an anchor, otherwise its destination is offset.
    const syncAnchor = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
      lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
      const isSection = link.hasAttribute('data-section-link');
      if (lenis) lenis.options.anchors = isSection ? journey : true;
      if (!isSection) return;
      cancelJourney?.();
      const section = document.getElementById(url.hash.slice(1));
      if (!section) return;
      // Keep Back and the next Tab stop in sync without a native jump
      // before Lenis handles the anchor as the click reaches window.
      event.preventDefault();
      if (location.hash !== url.hash) window.history.pushState(window.history.state, '', url.hash);
      section.querySelector<HTMLElement>('h2[tabindex], h3[tabindex]')?.focus({ preventScroll: true });
      if (!lenis) glide(section);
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
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event('content-resized'));
    };
    const observer = new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.height - height) < 1) return;
      height = entry.contentRect.height;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refresh, 180);
    });
    if (main) observer.observe(main);

    sync();
    query.addEventListener('change', sync);
    const unsubscribePreference = subscribeMotionPreference(sync);
    document.addEventListener('click', syncAnchor, true);
    return () => {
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
