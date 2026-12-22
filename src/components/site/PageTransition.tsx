'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { objectCommitted, objectNavigation, stopObject } from '@/components/work/objects/bridge';
import { getLenis, travelTo } from './SmoothScroll';
import { arriveAt, ensureEntry, remember, stampEntry } from './history';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';

type Screen = 'browser' | 'phone';
type PendingRoute = {
  pathname: string;
  position?: number;
  screens?: Screen[];
  index?: boolean;
  fallback?: boolean;
  /** A new history entry (a link), rather than Back or Forward. */
  push?: boolean;
  /** Back from a case: its screens return to the preview they came from. */
  returning?: boolean;
  finish: () => void;
};
type Begin = {
  direction?: 'forward' | 'back';
  targetPosition?: number;
  source?: HTMLElement | null;
  objectSlug?: string;
  /** Commit without a transition: the browser has already shown the page. */
  instant?: boolean;
  /** Back or Forward through history; `navigate` hands the traversal to the router. */
  traverse?: boolean;
  /** Back out of a case whose header is on screen: its screens fly back to their preview. */
  returning?: boolean;
};
const POSITION = '__khMotionPosition';
const REPLAY = '__khReplay';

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

function onScreen(element: HTMLElement) {
  const box = element.getBoundingClientRect();
  return box.width > 0 && box.bottom > 0 && box.top < innerHeight;
}

/** The first painted background at or above an element. */
function groundOf(element: Element | null | undefined) {
  for (let el = element; el && el !== document.documentElement; el = el.parentElement) {
    const colour = getComputedStyle(el).backgroundColor;
    if (colour && colour !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(colour)) return colour;
  }
  return getComputedStyle(document.body).backgroundColor;
}

/** The ground at a point, found by geometry (hit testing is unreliable mid-transition). */
function groundAt(x: number, y: number) {
  let at: Element | null = document.getElementById('main');
  for (let depth = 0; at && depth < 12; depth++) {
    const inside: Element | undefined = [...at.children].find((child) => {
      const box = child.getBoundingClientRect();
      return box.left <= x && box.right >= x && box.top <= y && box.bottom >= y;
    });
    if (!inside) break;
    at = inside;
  }
  return groundOf(at);
}
const centreGround = () => groundAt(innerWidth / 2, innerHeight / 2);

// At the top of a page the header shows the page's own ground through it. During a change it
// needs a surface of its own, and that surface should be the same colour as the ground it covers,
// or the bar changes colour on the outgoing page (cream over a blue or green case header).
function routeSurface() {
  const root = document.documentElement;
  const header = document.querySelector<HTMLElement>('body > header');
  if (!header || window.scrollY > 12 || header.hasAttribute('data-open')) root.style.removeProperty('--route-surface');
  else root.style.setProperty('--route-surface', groundAt(innerWidth / 2, header.getBoundingClientRect().height / 2));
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

// Where focus should return when the visitor comes back to a history entry: the link that
// took them away from it. Kept per history position for this document only.
type Return = { href: string; text: string };
const returns = new Map<number, Return>();
let keyboard = false;

function placeFocus(target: HTMLElement) {
  if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) {
    target.tabIndex = -1;
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  }
  // A mouse visitor should not see a ring appear on arrival; a keyboard visitor should.
  target.focus({ preventScroll: true, focusVisible: keyboard } as FocusOptions);
}

/**
 * A route change replaces the element that had focus, which leaves keyboard and screen reader
 * visitors at the top of nothing. Going forward, start them at the new page's content. Coming
 * back, return them to the link they followed, as a browser does for a page it kept.
 */
function restoreFocus(position: number, back: boolean, from: string) {
  const active = document.activeElement;
  if (active && active !== document.body && active.isConnected && !active.closest('[inert]')) return;
  // First look leaves Home through a form, so there is no outgoing link
  // to restore. Only focus the button if the saved position shows it.
  if (back && from === '/look') {
    const submit = document.querySelector<HTMLButtonElement>('form[data-track="home-look"] button');
    if (submit && onScreen(submit)) return placeFocus(submit);
  }
  const saved = back ? returns.get(position) : undefined;
  if (saved) {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('main a[href], body > footer a[href]')]
      .filter((a) => a.getAttribute('href') === saved.href && a.getClientRects().length);
    const link = links.find((a) => a.textContent?.trim().slice(0, 60) === saved.text) ?? links[0];
    if (link) return placeFocus(link);
  }
  const main = document.getElementById('main');
  if (main) placeFocus(main);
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
  // The navigation in flight and the history position it arrives at, for focus on arrival.
  const travel = useRef<{ traverse: boolean; position: number } | null>(null);
  // Where Back or Forward should leave the returning page.
  const restore = useRef<{ path: string; y?: number } | null>(null);

  useLayoutEffect(() => {
    const arriving = travel.current;
    // The First look form pushes directly through the router. Count its
    // new entry too, so Forward uses the right direction and focus target.
    if (pathname === '/look' && currentPath.current !== pathname && !arriving && !restore.current && !pending.current) {
      position.current += 1;
      stampEntry({ [POSITION]: position.current });
    }
    if (currentPath.current !== pathname && arriving) {
      travel.current = null;
      // Focus after the incoming snapshot exists, so nothing on the outgoing page changes.
      const from = currentPath.current;
      requestAnimationFrame(() => restoreFocus(arriving.position, arriving.traverse, from));
    }
    currentPath.current = pathname;
    // Back and Forward: put the returning page where the visitor left it before the browser
    // takes the incoming picture. A link keeps Next's own top-of-page or anchor position.
    const back = restore.current;
    if (back?.path === pathname) {
      restore.current = null;
      if (back.y !== undefined) window.scrollTo({ top: back.y, behavior: 'instant' });
    }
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
      const slug = document.documentElement.dataset.caseTransition;
      if (route.returning && route.screens?.length && slug) {
        // The same project's preview on the page returned to, where the visitor left it.
        const preview = [...document.querySelectorAll<HTMLElement>(`main [data-case-preview="${slug}"]`)]
          .find((el) => !el.closest('[data-case-hero]') && onScreen(el));
        // Without the preview on screen, the page still fades through its own ground, not the paper.
        const ground = preview ? groundOf(preview.closest('[data-case-card], [data-case-next]')?.parentElement ?? preview.parentElement) : centreGround();
        if (ground) document.documentElement.style.setProperty('--arrival-ground', ground);
        if (preview) shareScreens(preview, route.screens);
      } else if (route.screens?.length && hero && hero.dataset.casePreview === slug) {
        document.documentElement.style.setProperty('--arrival-ground', getComputedStyle(hero).getPropertyValue('--case-ground'));
        shareScreens(hero, route.screens);
      }
      if (route.position !== undefined) {
        position.current = route.position;
        if (route.push) stampEntry({ [POSITION]: route.position });
      }
      route.finish();
    }
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    let active: ViewTransition | null = null;
    let timeout = 0;
    let captureDeadline = 0;
    // While a transition holds the screen, hit testing lands on the root element, so a click on
    // what the visitor sees would be lost. Before the new page shows, remember where the outgoing
    // links were; once it shows, pass the click to whatever is under the pointer on the new page.
    let rescue: { from: number; until: number; shownAt: number; links: { href: string; box: DOMRect }[] } | null = null;
    // When the pointer last went down: a tap that started on the outgoing page belongs to it, even
    // if a busy main thread delivers its click after the new page has appeared.
    let downAt = 0;
    let touch = false;
    const passOn = (x: number, y: number) => requestAnimationFrame(() => requestAnimationFrame(() => {
      const target = document.elementFromPoint(x, y)?.closest<HTMLElement>('a[href], button, summary, label, [role="button"], input, select, textarea');
      if (!target || target.closest('[inert]')) return;
      if (target.matches('input, select, textarea')) target.focus();
      else target.click();
    }));
    const linksOnScreen = () => [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].flatMap((a) => {
      const box = a.getBoundingClientRect();
      if (!box.width || box.bottom <= 0 || box.top >= innerHeight || a.target && a.target !== '_self' || a.hasAttribute('download')) return [];
      return [{ href: a.href, box }];
    });
    const savedPosition = window.history.state?.[POSITION];
    position.current = typeof savedPosition === 'number' ? savedPosition : 0;
    window.history.replaceState({ ...window.history.state, [POSITION]: position.current }, '');
    ensureEntry();
    // The browser restores a reload or a return from another site itself. After that the site
    // restores positions, so Back can animate from the page being left.
    const lifecycle = new AbortController();
    const manual = () => requestAnimationFrame(() => { window.history.scrollRestoration = 'manual'; });
    if (document.readyState === 'complete') manual();
    else window.addEventListener('load', manual, { once: true, signal: lifecycle.signal });
    window.addEventListener('pagehide', () => {
      remember();
      window.history.scrollRestoration = 'auto';
    }, { signal: lifecycle.signal });
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) manual();
    }, { signal: lifecycle.signal });

    // Let a new gesture take over from the snapshot as soon as the page
    // is ready. Otherwise a fast reader scrolls underneath a frozen frame.
    const takeOver = () => {
      if (pending.current) return;
      active?.skipTransition();
      arrival.current?.cancel();
    };

    const begin = (destination: string, navigate: () => void, { direction = 'forward', targetPosition, source, objectSlug, instant = false, traverse = false, returning = false }: Begin = {}) => {
      window.dispatchEvent(new Event('route-start'));
      if (!traverse) remember();
      const arriving = traverse ? targetPosition : position.current + 1;
      travel.current = arriving === undefined ? null : { traverse, position: arriving };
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
        if (!traverse) {
          pending.current = { pathname: destination, position: position.current + 1, push: true, finish: () => { pending.current = null; } };
        } else if (targetPosition !== undefined) position.current = targetPosition;
        root.dataset.routeArrival = direction;
        navigate();
      }, !prefersReducedMotion() && !instant)) return;

      // WebKit can lose the page when it snapshots the fixed menu and
      // releases its scroll lock. Keep the menu intact until commit and
      // animate the destination alone on engines without nested groups.
      const fromMenu = !!document.querySelector('body > header[data-open]');
      const singleSurface = fromMenu && !CSS.supports('view-transition-group', 'nearest');
      // A swipe through history has already shown the page: commit it without a second animation.
      if (instant || singleSurface || !document.startViewTransition || typeof ViewTransition === 'undefined' || !('types' in ViewTransition.prototype) || prefersReducedMotion()) {
        root.dataset.routeArrival = direction;
        if (!traverse) {
          // The same history accounting works when animation is disabled.
          pending.current = { pathname: destination, position: position.current + 1, fallback: true, push: true, finish: () => { pending.current = null; } };
        } else if (targetPosition !== undefined) position.current = targetPosition;
        navigate();
        return;
      }

      // While the outgoing page is held still, a click lands on the root rather than the link
      // under the pointer. Remember where the links were so a change of mind still counts.
      rescue = { from: performance.now(), until: Infinity, shownAt: Infinity, links: linksOnScreen() };

      let resolve: () => void;
      const canShare = CSS.supports('view-transition-class', 'case-morph');
      const index = canShare && destination === '/work' && direction === 'forward' && !traverse;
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
        position: traverse ? targetPosition : position.current + 1,
        push: !traverse,
        returning: returning && screens.length > 0,
        finish: () => {
          window.clearTimeout(captureDeadline);
          if (pending.current === route) {
            pending.current = null;
            delete root.dataset.routeWaiting;
          }
          resolve();
        },
      };
      pending.current = route;
      routeSurface();
      root.dataset.routeChanging = '';

      const update = () => {
        // A later click can supersede a transition before the browser has captured its old view.
        if (pending.current !== route) return;
        // Its value is the direction, for anything that should keep still on the way back
        root.dataset.routeArrival = direction;
        navigate();
        return committed.then(async () => {
          if (route.fallback || active !== transition || location.pathname !== destination) return;
          await prepareImages();
          routeSurface();
          // Commit the incoming header theme before the browser freezes its snapshot.
          flushSync(() => window.dispatchEvent(new Event('route-capture')));
        });
      };

      const transition = document.startViewTransition({ update, types });
      active = transition;
      // Only hold a screenshot for a short navigation. Otherwise let the
      // outgoing page keep responding and use the existing arrival animation.
      const deadline = window.setTimeout(() => {
        if (pending.current !== route || active !== transition) return;
        root.dataset.routeWaiting = '';
        route.fallback = true;
        transition.skipTransition();
        route.screens = undefined;
        route.index = false;
        delete root.dataset.routeChanging;
        delete root.dataset.routeFromMenu;
        root.style.removeProperty('--route-surface');
        clearCase();
      }, 360);
      captureDeadline = deadline;
      // A failed navigation must not leave a frozen snapshot or an unresolved update callback.
      timeout = window.setTimeout(() => {
        route.finish();
        transition.skipTransition();
      }, 8000);
      const settle = () => {
        if (active !== transition) return;
        active = null;
        if (rescue) rescue.until = performance.now() + 500;
        window.clearTimeout(timeout);
        window.clearTimeout(captureDeadline);
        delete root.dataset.routeChanging;
        delete root.dataset.routeFromMenu;
        root.style.removeProperty('--route-surface');
        clearCase();
        window.dispatchEvent(new Event('route-settled'));
      };
      void transition.ready.then(() => {
        window.clearTimeout(deadline);
        if (rescue && active === transition) rescue.shownAt = performance.now();
      }, () => window.clearTimeout(deadline));
      void transition.finished.then(settle, settle);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      // A quick second tap ends the transition, so its click can reach the arriving page itself.
      const early = touch && !!rescue && performance.now() < Math.min(rescue.until, rescue.from + 340);
      if (rescue && performance.now() < rescue.until && (event.target === root || early)) {
        const { clientX: x, clientY: y } = event;
        if (early) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
        if (touch ? !early && performance.now() >= rescue.shownAt : downAt >= rescue.shownAt) {
          // The pointer went down on the arriving page, which also ended its transition.
          event.preventDefault();
          rescue = null;
          passOn(x, y);
          return;
        }
        const hit = rescue.links.find(({ box }) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom);
        const url = hit && new URL(hit.href);
        if (url && url.origin === location.origin && url.pathname !== currentPath.current && url.pathname !== pending.current?.pathname) {
          event.preventDefault();
          rescue = null;
          begin(url.pathname, () => router.push(url.pathname + url.search + url.hash), { direction: url.pathname === '/' ? 'back' : 'forward' });
        }
        return;
      }
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === currentPath.current) return;
      event.preventDefault();
      // A quick second tap on the same destination must not add another history entry.
      if (pending.current?.pathname === url.pathname || (link.dataset.object && root.dataset.caseTransition === link.dataset.object)) return;
      returns.set(position.current, { href: link.getAttribute('href') ?? '', text: link.textContent?.trim().slice(0, 60) ?? '' });
      const up = url.pathname === '/' || (url.pathname === '/work' && currentPath.current.startsWith('/work/'))
        || (url.pathname === '/notes' && currentPath.current.startsWith('/notes/'));
      const preview = link.closest('[data-case-card], [data-case-next]')?.querySelector<HTMLElement>('[data-case-preview]');
      const scene = link.closest<HTMLElement>('[data-scene]');
      const source = link.hasAttribute('data-call-link') ? link
        : url.hash ? null
        : preview && url.pathname === `/work/${preview.dataset.casePreview}` ? preview
        : scene && url.pathname === `/work/${scene.dataset.scene}` ? scene : null;
      begin(url.pathname, () => router.push(url.pathname + url.search + url.hash), { direction: up ? 'back' : 'forward', source, objectSlug: link.dataset.object });
    };

    // Hand a traversal to the router inside the transition, after the outgoing picture exists.
    const replay = (state: unknown) => {
      const event = new PopStateEvent('popstate', { state });
      Object.defineProperty(event, REPLAY, { value: true });
      window.dispatchEvent(event);
    };
    const onPopState = (event: PopStateEvent) => {
      if ((event as PopStateEvent & { [REPLAY]?: boolean })[REPLAY]) return;
      const target = event.state?.[POSITION];
      const targetPosition = typeof target === 'number' ? target : undefined;
      const direction = targetPosition !== undefined && targetPosition > position.current ? 'forward' : 'back';
      // With manual restoration nothing has moved yet: this is where the visitor left the page.
      const manual = window.history.scrollRestoration === 'manual';
      if (manual) remember();
      const y = arriveAt(event.state);
      if (location.pathname === currentPath.current) {
        // Another section of the same page.
        if (manual) {
          const section = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
          const fallback = section ? window.scrollY + section.getBoundingClientRect().top - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) : 0;
          travelTo(y ?? fallback);
        }
        return;
      }
      const shown = !!(event as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition;
      restore.current = manual ? { path: location.pathname, y } : null;
      if (shown || !manual) {
        // The router commits right after this listener; the browser has shown or will place the page.
        begin(location.pathname, () => {}, { direction, targetPosition, instant: true, traverse: true });
        return;
      }
      // Keep the outgoing page in place until the transition has its picture.
      event.stopImmediatePropagation();
      const state = event.state;
      // Leaving a case from its header: the screens go back to the card or preview they came from.
      const hero = currentPath.current.startsWith('/work/') ? document.querySelector<HTMLElement>('[data-case-hero]') : null;
      const returning = !!hero && onScreen(hero) && direction === 'back';
      begin(location.pathname, () => replay(state), { direction, targetPosition, traverse: true, source: returning ? hero : null, returning });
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
        ? event.target.closest<HTMLAnchorElement>('header a[href], footer a[href], a[data-object], a[data-case-preview], [data-scene] a[href], [data-case-card] a[href^="/work/"], [data-example] a[href^="/work/"]')
        : null;
      if (!link || link.origin !== location.origin || link.pathname === currentPath.current) return;
      const warm = () => router.prefetch(link.pathname + link.search);
      window.clearTimeout(intent);
      if (event.type === 'pointerover') {
        // The first pointerover after scrolling fires before pointermove
        // clears the scrolling flag. Test it at the end of the dwell.
        intent = window.setTimeout(() => {
          if (link.matches(':hover') && !root.hasAttribute('data-scrolling')) warm();
        }, 90);
      } else if (event.type === 'pointerdown' || link.matches(':focus-visible')) warm();
    };
    // A visitor exploring a case has signalled interest even on a touch
    // screen. Warm just that route while they read the selected chapter.
    const warmStory = (event: Event) => {
      if (!(event.target instanceof HTMLInputElement) || event.target.type !== 'radio') return;
      const story = event.target.closest('[data-exhibit]');
      const link = story?.querySelector<HTMLAnchorElement>('a[href^="/work/"]');
      if (link) router.prefetch(link.pathname);
    };
    const hints = new AbortController();
    document.addEventListener('change', warmStory, { signal: hints.signal });
    for (const event of ['pointerover', 'pointerdown', 'focusin']) {
      document.addEventListener(event, warmLink, { passive: true, signal: hints.signal });
    }
    for (const event of ['wheel', 'touchmove', 'pointerdown', 'keydown']) {
      window.addEventListener(event, takeOver, { capture: true, passive: true, signal: hints.signal });
    }
    window.addEventListener('keydown', (event) => { if (!event.metaKey && !event.ctrlKey && !event.altKey) keyboard = true; }, { capture: true, passive: true, signal: hints.signal });
    // Touch input can be timestamped after a busy main thread frees up, so only a mouse or pen
    // press is trusted to have started on the arriving page.
    window.addEventListener('pointerdown', (event) => { keyboard = false; touch = event.pointerType === 'touch'; downAt = touch ? 0 : event.timeStamp; }, { capture: true, passive: true, signal: hints.signal });
    // On the window, so an early tap is claimed before any handler on the arriving page.
    window.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState, true);
    const unsubscribePreference = subscribeMotionPreference(onPreference);
    return () => {
      hints.abort();
      lifecycle.abort();
      window.clearTimeout(intent);
      window.removeEventListener('click', onClick, true);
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
