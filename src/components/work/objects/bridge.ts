import { getGsap } from '@/lib/gsap';
import { getLenis } from '@/components/site/SmoothScroll';

// The site router stays responsible for navigation, history and accessibility.
// This small bridge lets the work page retain its canvas across one route commit.
type Commit = (frame?: HTMLCanvasElement) => Promise<boolean>;
type Open = (slug: string, commit: Commit, signal: AbortSignal) => Promise<void>;
type Return = { slug: string; top: number; frame?: HTMLCanvasElement };
let enter: Open | undefined;
let active: AbortController | undefined;
let arrive: ((path: string) => void) | undefined;
let last: Return | undefined;
let reverse: Return | undefined;
let removeCover: (() => void) | undefined;

// The previous route has already released its GPU resources. Hold a single
// still of the selected object while the returning route acquires its lens.
function coverReturn(frame: HTMLCanvasElement) {
  const cover = document.createElement('div');
  cover.setAttribute('aria-hidden','true');
  cover.style.cssText = 'position:fixed;inset:0;z-index:80;pointer-events:none;display:grid;place-items:center;overflow:hidden;background:var(--studio)';
  cover.dataset.objectReturn='';
  cover.append(frame);
  document.body.append(cover);
  const remove = () => {
    window.clearTimeout(deadline);
    cover.remove();
    removeCover = undefined;
  };
  const deadline = window.setTimeout(remove, 850);
  removeCover = remove;
}

export function registerObject(open: Open) {
  enter = open;
  return () => { if (enter === open) enter = undefined; };
}

// Browser history may carry the booking gallery's deep scroll offset
// into the index on a touch device. Restore the position of the link.
function restoreIndex({ top, slug }: Return) {
  // ScrollTrigger records the outgoing case when its triggers revert. Its
  // next refresh would otherwise reapply that offset after the route restored.
  const { ScrollTrigger } = getGsap();
  ScrollTrigger.clearScrollMemory();
  const lenis = getLenis();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(top, { immediate: true, force: true });
  } else ScrollTrigger.getScrollFunc(window)(top);
  document.querySelector<HTMLElement>(`[data-object="${slug}"]`)?.focus({ preventScroll: true });
}

export function returningObject() {
  removeCover?.();
  const item = reverse;
  if (item) restoreIndex(item);
  reverse = undefined;
  return item;
}

export function objectCommitted(path: string) {
  if (path === '/work' && reverse) restoreIndex(reverse);
  arrive?.(path);
}

export function stopObject() {
  removeCover?.();
  active?.abort();
  arrive?.('');
}

export function objectNavigation(
  from: string, to: string, slug: string | undefined,
  go: () => void, enabled: boolean,
) {
  stopObject();
  reverse = undefined;
  if (enabled && last && from === '/work/' + last.slug && to === '/work') {
    reverse = last;
    if (last.frame) coverReturn(last.frame);
    last = undefined;
    go();
    return true;
  }
  last = undefined;
  if (!enabled || !enter || !slug || from !== '/work' || to !== '/work/' + slug) return false;
  const top = window.scrollY;
  const controller = new AbortController();
  active = controller;
  document.documentElement.dataset.caseTransition = slug;
  let sent = false;
  const commit: Commit = (frame) => new Promise<boolean>((done) => {
    if (controller.signal.aborted || sent) { done(false); return; }
    sent = true;
    const deadline = window.setTimeout(() => finish(''),2200);
    function finish(path: string) {
      window.clearTimeout(deadline);
      if (arrive === finish) arrive = undefined;
      if (path === to) last = { slug: to.slice('/work/'.length), top, frame };
      done(path === to);
    }
    arrive = finish;
    go();
  });
  void enter(slug,commit,controller.signal).catch(() => {
    if (!sent && !controller.signal.aborted) go();
  }).finally(() => {
    if (active !== controller) return;
    active = undefined;
    if (document.documentElement.dataset.caseTransition === slug) {
      delete document.documentElement.dataset.caseTransition;
    }
    window.dispatchEvent(new Event('route-settled'));
  });
  return true;
}
