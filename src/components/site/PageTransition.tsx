'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { objectCommitted, objectNavigation, stopObject } from '@/components/work/objects/bridge';
import { getLenis } from './SmoothScroll';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';

type Screen = 'browser' | 'phone';
type PendingRoute = {
  pathname: string;
  position?: number;
  screens?: Screen[];
  index?: boolean;
  fallback?: boolean;
  finish: () => void;
};
const POSITION = '__khMotionPosition';

function share(element: HTMLElement | null | undefined, name: string, group: string) {
  if (!element) return false;
  const box = element.getBoundingClientRect();
  if (!box.width || box.bottom <= 0 || box.top >= innerHeight) return false;
  element.style.viewTransitionName = name;
  element.style.setProperty('view-transition-class', group);
  element.dataset.sharedCase = '';
  return true;
}

// The two devices move independently. A single recording in Selected work
// can be portrait on a phone and landscape on a laptop.
function shareScreens(source: HTMLElement, from?: Screen[]) {
  const screens: Screen[] = [];
  const browser = source.querySelector<HTMLElement>('[data-browser-frame], [data-device="tablet"]');
  let phone = source.querySelector<HTMLElement>('[data-phone-frame], [data-device="phone"]');
  const portrait = browser && browser.offsetHeight > browser.offsetWidth;
  if (portrait) phone = browser;
  if (!portrait && (!from || from.includes('browser')) && share(browser, 'case-exhibit', 'case-morph')) screens.push('browser');
  if ((!from || from.includes('phone')) && share(phone, 'case-phone', 'case-morph')) screens.push('phone');
  return screens;
}

function shareProjects(arriving: boolean) {
  if (arriving) {
    document.querySelectorAll<HTMLElement>('[data-object]').forEach(link => {
      share(link.querySelector('img'), 'work-' + link.dataset.object, 'case-object');
    });
    return;
  }
  if (document.querySelector('body > header[data-open]')) {
    document.querySelectorAll<HTMLElement>('[data-project-link]').forEach(link => {
      share(link.querySelector('img'), 'work-' + link.dataset.projectLink, 'case-object');
    });
    return;
  }
  const current = document.querySelector<HTMLElement>('[data-scene] [data-project][data-active]');
  if (current) share(current.querySelector<HTMLElement>(':scope > *'), 'work-' + current.dataset.project, 'case-object');
}

function clearCase() {
  document.querySelectorAll<HTMLElement>('[data-shared-case]').forEach((element) => {
    element.style.removeProperty('view-transition-name');
    element.style.removeProperty('view-transition-class');
    delete element.dataset.sharedCase;
  });
  delete document.documentElement.dataset.caseTransition;
  document.documentElement.style.removeProperty('--arrival-ground');
}

/** Give visible stills a brief chance to decode before the browser takes the incoming snapshot. */
async function prepareImages() {
  const images = [...document.querySelectorAll<HTMLImageElement>('main img')].filter((image) => {
    const box = image.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && box.top < innerHeight && box.bottom > 0 && getComputedStyle(image).visibility === 'visible';
  });
  let timeout = 0;
  await Promise.race([
    Promise.all(images.map((image) => image.decode().catch(() => {}))),
    new Promise<void>((done) => { timeout = window.setTimeout(done, 80); }),
  ]);
  window.clearTimeout(timeout);
}

/**
 * Capture the viewport, rather than a main element thousands of pixels tall. Next still owns
 * navigation, prefetching, focus and history; the promise only holds the reveal until it commits.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const currentPath = useRef(pathname);
  const pending = useRef<PendingRoute | null>(null);
  const position = useRef(0);
  const arrival = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    currentPath.current = pathname;
    // Discard wheel inertia from the old page without overriding Next's anchor/history position.
    const lenis = getLenis();
    lenis?.resize();
    lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
    objectCommitted(pathname);
    const route = pending.current;
    if (route?.pathname === pathname) {
      if (route.fallback && !prefersReducedMotion()) {
        arrival.current?.cancel();
        arrival.current = document.getElementById('main')?.animate(
          [{ transform: 'translateY(10px)' }, { transform: 'none' }],
          { duration: 240, easing: 'cubic-bezier(.16, 1, .3, 1)' },
        ) ?? null;
      }
      if (route.index) shareProjects(true);
      const hero = document.querySelector<HTMLElement>('[data-case-hero]');
      if (route.screens?.length && hero && hero.dataset.casePreview === document.documentElement.dataset.caseTransition) {
        document.documentElement.style.setProperty('--arrival-ground', getComputedStyle(hero).getPropertyValue('--case-ground'));
        shareScreens(hero, route.screens);
      }
      if (route.position !== undefined) {
        position.current = route.position;
        window.history.replaceState({ ...window.history.state, [POSITION]: route.position }, '');
      }
      route.finish();
    }
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    let active: ViewTransition | null = null;
    let timeout = 0;
    let captureDeadline = 0;
    const savedPosition = window.history.state?.[POSITION];
    position.current = typeof savedPosition === 'number' ? savedPosition : 0;
    window.history.replaceState({ ...window.history.state, [POSITION]: position.current }, '');

    // Let a new gesture take over from the snapshot as soon as the page
    // is ready. Otherwise a fast reader scrolls underneath a frozen frame.
    const takeOver = () => {
      if (pending.current) return;
      active?.skipTransition();
      arrival.current?.cancel();
    };

    const begin = (destination: string, navigate?: () => void, direction: 'forward' | 'back' = 'forward', targetPosition?: number, source?: HTMLElement | null, objectSlug?: string) => {
      window.dispatchEvent(new Event('route-start'));
      arrival.current?.cancel();
      pending.current?.finish();
      active?.skipTransition();
      clearCase();
      delete root.dataset.routeFromMenu;
      window.clearTimeout(timeout);
      window.clearTimeout(captureDeadline);
      const lenis = getLenis();
      lenis?.scrollTo(window.scrollY, { immediate: true, force: true });

      if (objectNavigation(currentPath.current, destination, objectSlug, () => {
        if (navigate) {
          pending.current = { pathname: destination, position: position.current + 1, finish: () => { pending.current = null; } };
        } else if (targetPosition !== undefined) position.current = targetPosition;
        root.dataset.routeArrival = direction;
        navigate?.();
      }, !prefersReducedMotion())) return;

      // WebKit can lose the page when it snapshots the fixed menu and
      // releases its scroll lock. Keep the menu intact until commit and
      // animate the destination alone on engines without nested groups.
      const fromMenu = !!document.querySelector('body > header[data-open]');
      const singleSurface = fromMenu && !CSS.supports('view-transition-group', 'nearest');
      if (singleSurface || !document.startViewTransition || typeof ViewTransition === 'undefined' || !('types' in ViewTransition.prototype) || prefersReducedMotion()) {
        root.dataset.routeArrival = direction;
        if (navigate) {
          // The same history accounting works when animation is disabled.
          pending.current = { pathname: destination, position: position.current + 1, fallback: true, finish: () => { pending.current = null; } };
        } else if (targetPosition !== undefined) position.current = targetPosition;
        navigate?.();
        return;
      }

      let resolve: () => void;
      const canShare = CSS.supports('view-transition-class', 'case-morph');
      const index = canShare && destination === '/work' && direction === 'forward' && !!navigate;
      const slug = source?.dataset.casePreview ?? source?.dataset.scene;
      const screens = canShare && source && slug ? shareScreens(source) : [];
      const types = ['page', direction];
      if (source?.hasAttribute('data-call-link')) types.push('book-call');
      if (index) {
        shareProjects(false);
        types.push('case-index');
      }
      if (screens.length && slug) {
        root.dataset.caseTransition = slug;
        types.push('case-open');
        // Preserve the foreground model's position over the home devices.
        share(source?.querySelector<HTMLElement>('[data-project][data-active] > *'), 'case-art', 'case-art');
      }
      // The outgoing mobile menu belongs to the page snapshot, not the incoming small header.
      if (fromMenu) root.dataset.routeFromMenu = '';
      const committed = new Promise<void>((done) => { resolve = done; });
      const route: PendingRoute = {
        pathname: destination,
        screens,
        index,
        position: navigate ? position.current + 1 : targetPosition,
        finish: () => {
          window.clearTimeout(captureDeadline);
          if (pending.current === route) pending.current = null;
          resolve();
        },
      };
      pending.current = route;
      root.dataset.routeChanging = '';

      const update = () => {
        // A later click can supersede a transition before the browser has captured its old view.
        if (pending.current !== route) return;
        // Its value is the direction, for anything that should keep still on the way back
        root.dataset.routeArrival = direction;
        navigate?.();
        return committed.then(async () => {
          if (active !== transition || location.pathname !== destination) return;
          await prepareImages();
          // Commit the incoming header theme before the browser freezes its snapshot.
          flushSync(() => window.dispatchEvent(new Event('route-capture')));
        });
      };

      const transition = document.startViewTransition({ update, types });
      active = transition;
      // Allow a normal uncached route and its visible images to arrive without cutting off
      // the handoff. A genuinely slow request still releases the snapshot promptly.
      const deadline = window.setTimeout(() => {
        route.fallback = true;
        transition.skipTransition();
        if (active === transition) {
          route.screens = undefined;
          route.index = false;
          delete root.dataset.routeChanging;
          delete root.dataset.routeFromMenu;
          clearCase();
        }
      }, 900);
      captureDeadline = deadline;
      // A failed navigation must not leave a frozen snapshot or an unresolved update callback.
      timeout = window.setTimeout(() => {
        route.finish();
        transition.skipTransition();
      }, 8000);
      const settle = () => {
        if (active !== transition) return;
        active = null;
        window.clearTimeout(timeout);
        window.clearTimeout(captureDeadline);
        delete root.dataset.routeChanging;
        delete root.dataset.routeFromMenu;
        clearCase();
        window.dispatchEvent(new Event('route-settled'));
      };
      void transition.ready.then(() => window.clearTimeout(deadline), () => window.clearTimeout(deadline));
      void transition.finished.then(settle, settle);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === currentPath.current) return;
      event.preventDefault();
      // A quick second tap on the same destination must not add another history entry.
      if (pending.current?.pathname === url.pathname || (link.dataset.object && root.dataset.caseTransition === link.dataset.object)) return;
      const up = url.pathname === '/' || (url.pathname === '/work' && currentPath.current.startsWith('/work/'))
        || (url.pathname === '/notes' && currentPath.current.startsWith('/notes/'));
      const preview = link.closest('[data-case-card], [data-case-next]')?.querySelector<HTMLElement>('[data-case-preview]');
      const scene = link.closest<HTMLElement>('[data-scene]');
      const source = link.hasAttribute('data-call-link') ? link
        : url.hash ? null
        : preview && url.pathname === `/work/${preview.dataset.casePreview}` ? preview
        : scene && url.pathname === `/work/${scene.dataset.scene}` ? scene : null;
      begin(url.pathname, () => router.push(url.pathname + url.search + url.hash), up ? 'back' : 'forward', undefined, source, link.dataset.object);
    };

    const onPopState = (event: PopStateEvent) => {
      const target = event.state?.[POSITION];
      const targetPosition = typeof target === 'number' ? target : undefined;
      const direction = targetPosition !== undefined && targetPosition > position.current ? 'forward' : 'back';
      if (location.pathname !== currentPath.current) begin(location.pathname, undefined, direction, targetPosition);
    };
    const onPreference = () => {
      if (!prefersReducedMotion()) return;
      active?.skipTransition();
      arrival.current?.cancel();
    };
    // A visible menu should not request every route. Warm the chosen page
    // when someone reaches for a link, including keyboard and touch input.
    let intent = 0;
    const warmLink = (event: Event) => {
      const link = event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>('header a[href], a[data-object], a[data-case-preview], [data-scene] a[href]')
        : null;
      if (!link || link.origin !== location.origin || link.pathname === currentPath.current) return;
      const warm = () => router.prefetch(link.pathname + link.search);
      window.clearTimeout(intent);
      if (event.type === 'pointerover') {
        if (root.hasAttribute('data-scrolling')) return;
        intent = window.setTimeout(() => {
          if (link.matches(':hover') && !root.hasAttribute('data-scrolling')) warm();
        }, 90);
      } else if (event.type === 'pointerdown' || link.matches(':focus-visible')) warm();
    };
    const hints = new AbortController();
    for (const event of ['pointerover', 'pointerdown', 'focusin']) {
      document.addEventListener(event, warmLink, { passive: true, signal: hints.signal });
    }
    for (const event of ['wheel', 'touchmove', 'pointerdown', 'keydown']) {
      window.addEventListener(event, takeOver, { capture: true, passive: true, signal: hints.signal });
    }
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState, true);
    const unsubscribePreference = subscribeMotionPreference(onPreference);
    return () => {
      hints.abort();
      window.clearTimeout(intent);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState, true);
      stopObject();
      unsubscribePreference();
      pending.current?.finish();
      active?.skipTransition();
      arrival.current?.cancel();
      window.clearTimeout(timeout);
      window.clearTimeout(captureDeadline);
      delete root.dataset.routeChanging;
      delete root.dataset.routeFromMenu;
      clearCase();
    };
  }, [router]);

  return null;
}
