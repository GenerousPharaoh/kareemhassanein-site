'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { getLenis } from '@/components/site/SmoothScroll';
import { PLACES, SERVICE_AREAS, type PlaceId, type ServiceId } from '@/content/workFilters';
import { prefersReducedMotion } from '@/lib/useReducedMotion';
import { ServiceContext } from './CasePreview';
import styles from './WorkFilter.module.css';

const SECTORS = [
  { id: 'all', label: 'All cases', status: 'Showing all case studies.' },
  { id: 'clinics', label: 'Clinics', status: 'Showing clinics.' },
  { id: 'stores', label: 'Online stores', status: 'Showing online stores.' },
  { id: 'firms', label: 'Law firms', status: 'Showing law firms.' },
  { id: 'beyond', label: 'Personal projects', status: 'Showing personal projects.' },
] as const;

type FilterId = (typeof SECTORS)[number]['id'] | PlaceId | ServiceId;
const FILTER_KEY = '__khWorkFilter';
const FILTER_EVENT = 'work-filter-change';
const FILTERS = [...SECTORS, ...PLACES, ...SERVICE_AREAS];
const groups = [
  { id: 'services', label: 'Services', choices: SERVICE_AREAS },
  { id: 'findings', label: 'What I found', choices: PLACES },
] as const;
const initialFilter = (): FilterId => 'all';

function savedFilter(): FilterId {
  const asked = new URLSearchParams(window.location.search).get('filter');
  const choice = asked ?? window.history.state?.[FILTER_KEY];
  return FILTERS.find((item) => item.id === choice)?.id ?? 'all';
}

function subscribeFilter(changed: () => void) {
  window.addEventListener('popstate', changed);
  window.addEventListener(FILTER_EVENT, changed);
  return () => {
    window.removeEventListener('popstate', changed);
    window.removeEventListener(FILTER_EVENT, changed);
  };
}

/** Filter the server-rendered projects and keep the choice in the address and browser history. */
export function WorkFilter({ children }: { children: ReactNode }) {
  const filter = useSyncExternalStore(subscribeFilter, savedFilter, initialFilter);
  const [open, setOpen] = useState<string | null>();
  const [status, setStatus] = useState('');
  const barRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<{ id: FilterId; top: number } | null>(null);
  const prevRectsRef = useRef<Map<HTMLElement, DOMRect> | null>(null);
  const flipAnimsRef = useRef<Animation[]>([]);
  // The cover's height before a choice, while it is on screen: the project links above the
  // filters leave or return, and the cover eases to its new height instead of cutting.
  const coverRef = useRef<number | null>(null);
  const coverAnimsRef = useRef<Animation[]>([]);

  const active = groups.find((group) => group.choices.some(({ id }) => id === filter))?.id;
  const expanded = open === undefined ? active : open;
  const layout = active === 'findings' ? 'findings' : active === 'services' ? 'service'
    : filter === 'firms' || filter === 'stores' ? 'detail' : 'grid';

  useEffect(() => {
    return () => {
      flipAnimsRef.current.forEach((anim) => anim.cancel());
      flipAnimsRef.current = [];
      coverAnimsRef.current.forEach((anim) => anim.cancel());
    };
  }, []);

  useLayoutEffect(() => {
    // Skip the intermediate server-snapshot pass before useSyncExternalStore commits savedFilter().
    if (filter !== savedFilter()) return;
    const stage = document.getElementById('work-stage');
    let prepaintFrame = 0;
    if (stage) {
      stage.setAttribute('data-filter', filter);
      stage.setAttribute('data-layout', layout);
      stage.removeAttribute('data-group');
      if (stage.hasAttribute('data-prepaint')) {
        prepaintFrame = requestAnimationFrame(() => stage.removeAttribute('data-prepaint'));
      }
    }

    // Hold the cover at its old height and ease it to the new one, so the ground under the
    // project links never turns dark in one frame and the title is never scrolled away.
    const before = coverRef.current;
    coverRef.current = null;
    const cover = stage?.querySelector<HTMLElement>(':scope > [data-theme="light"]');
    const links = cover?.querySelector<HTMLElement>('nav');
    if (stage && cover && before !== null) {
      const after = cover.offsetHeight;
      if (Math.abs(after - before) > 1) {
        const leaving = after < before;
        const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
        if (leaving) stage.setAttribute('data-links-leaving', '');
        const height = cover.animate([{ height: `${before}px` }, { height: `${after}px` }], { duration: 300, easing, fill: 'forwards' });
        const fade = links?.animate(leaving
          ? [{ opacity: 1 }, { opacity: 0, translate: '0 -8px' }]
          : [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
        { duration: leaving ? 170 : 300, delay: leaving ? 0 : 40, easing: leaving ? 'ease-in' : easing, fill: 'both' });
        coverAnimsRef.current = [height, ...(fade ? [fade] : [])];
        // Remove the hold in the same moment the animation ends, so no frame shows the old height.
        void height.finished.then(() => {
          if (coverAnimsRef.current[0] !== height) return;
          coverAnimsRef.current = [];
          stage.removeAttribute('data-links-leaving');
          height.cancel();
          fade?.cancel();
        }, () => {});
      }
    }

    const anchor = anchorRef.current;
    anchorRef.current = null;
    let barResidual = 0;
    if (anchor && barRef.current) {
      const target = barRef.current.querySelector<HTMLElement>(`[data-chip="${anchor.id}"]`);
      if (target) {
        const shift = target.getBoundingClientRect().top - anchor.top;
        if (Math.abs(shift) > 0.5) {
          window.scrollBy({ top: shift, behavior: 'instant' });
          getLenis()?.scrollTo(window.scrollY, { immediate: true, force: true });
        }
        barResidual = anchor.top - target.getBoundingClientRect().top;
      }
    }

    const prevRects = prevRectsRef.current;
    prevRectsRef.current = null;
    if ((!prevRects && Math.abs(barResidual) <= 1) || prefersReducedMotion()) {
      return () => {
        if (prepaintFrame) cancelAnimationFrame(prepaintFrame);
      };
    }

    const anims: Animation[] = [];
    // When scrollY clamps at 0 (top of /work), glide the filter bar smoothly with the cards.
    if (barRef.current && Math.abs(barResidual) > 1) {
      const dyBar = Math.max(-360, Math.min(360, barResidual));
      anims.push(
        barRef.current.animate(
          [{ translate: `0 ${dyBar}px` }, { translate: '0 0' }],
          { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        ),
      );
    }

    if (prevRects && resultsRef.current) {
      const maxDy = Math.max(140, Math.min(360, Math.abs(barResidual) + 24));
      const items = resultsRef.current.querySelectorAll<HTMLElement>('li[data-sectors]');
      for (const el of items) {
        const next = el.getBoundingClientRect();
        if (!next.width || !next.height) continue;
        if (next.bottom < -40 || next.top > window.innerHeight + 120) continue;
        const prev = prevRects.get(el);
        if (prev) {
          const dx = Math.max(-240, Math.min(240, prev.left - next.left));
          const dy = Math.max(-maxDy, Math.min(maxDy, prev.top - next.top));
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
            anims.push(
              el.animate(
                [{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }],
                { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
              ),
            );
          }
        } else if (prevRects.size > 0) {
          anims.push(
            el.animate(
              [{ translate: '0 12px' }, { translate: '0 0' }],
              { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
            ),
          );
        }
      }
    }
    flipAnimsRef.current = anims;
    return () => {
      if (prepaintFrame) cancelAnimationFrame(prepaintFrame);
    };
  }, [filter, layout]);

  const choose = (id: FilterId, button: HTMLButtonElement) => {
    if (id === filter) return;
    anchorRef.current = { id, top: button.getBoundingClientRect().top };
    // A quick second choice settles the previous one at once (cancel, never finish: finishing a
    // cancelled animation with fill would apply its end state again).
    coverAnimsRef.current.forEach((anim) => anim.cancel());
    coverAnimsRef.current = [];
    document.getElementById('work-stage')?.removeAttribute('data-links-leaving');
    const cover = document.querySelector<HTMLElement>('#work-stage > [data-theme="light"]');
    coverRef.current = cover && !prefersReducedMotion() && cover.getBoundingClientRect().bottom > 0 ? cover.offsetHeight : null;
    flipAnimsRef.current.forEach((anim) => anim.cancel());
    flipAnimsRef.current = [];
    if (!prefersReducedMotion() && resultsRef.current) {
      const map = new Map<HTMLElement, DOMRect>();
      for (const el of resultsRef.current.querySelectorAll<HTMLElement>('li[data-sectors]')) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) map.set(el, rect);
      }
      prevRectsRef.current = map;
    } else {
      prevRectsRef.current = null;
    }

    const url = new URL(window.location.href);
    if (id === 'all') url.searchParams.delete('filter');
    else url.searchParams.set('filter', id);
    window.history.replaceState({ ...window.history.state, [FILTER_KEY]: id }, '', url);
    window.dispatchEvent(new Event(FILTER_EVENT));
    if (SECTORS.some((sector) => sector.id === id)) setOpen(undefined);
    const item = FILTERS.find((entry) => entry.id === id);
    if (item) setStatus('status' in item ? item.status : item.label);
  };

  const chip = ({ id, label }: { id: FilterId; label: string }) => (
    <button
      key={id}
      type="button"
      className={styles.chip}
      data-chip={id}
      aria-pressed={filter === id}
      onClick={(event) => choose(id, event.currentTarget)}
    >
      {label}
    </button>
  );

  return (
    <>
      <div ref={barRef} className={`container ${styles.bar}`} data-work-filter={filter}>
        <div className={styles.options} role="group" aria-label="Filter case studies">
          {SECTORS.map(chip)}
          <div className={styles.groups}>
            {groups.map((group) => (
              <button key={group.id} type="button" className={styles.toggle}
                data-toggle={group.id}
                aria-expanded={expanded === group.id}
                aria-controls={`work-${group.id}`}
                data-selected={active === group.id || undefined}
                onClick={() => setOpen(expanded === group.id ? null : group.id)}>
                {group.label}
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </div>
        </div>
        {groups.map((group) => (
          <div key={group.id} className={styles.drawer} data-drawer={group.id} inert={expanded !== group.id}>
            <div className={styles.clip}>
              <div id={`work-${group.id}`} role="group" aria-label={group.label} className={styles.findings}>
                {group.choices.map(chip)}
              </div>
            </div>
          </div>
        ))}
        <p className="sr-only" role="status">{status}</p>
      </div>
      <div ref={resultsRef} className={styles.results} data-work-results="">
        <ServiceContext value={active === 'services' ? filter : null}>{children}</ServiceContext>
      </div>
    </>
  );
}
