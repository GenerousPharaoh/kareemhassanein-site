'use client';

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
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
const FILTER_EVENT = 'work-filter-change';
const FILTERS = [...SECTORS, ...PLACES, ...SERVICE_AREAS];
const groups = [
  { label: 'Projects', choices: SECTORS.slice(1) },
  { label: 'Services', choices: SERVICE_AREAS },
  { label: 'What I found', choices: PLACES },
] as const;
const initialFilter = (): FilterId => 'all';

function layoutFor(id: FilterId) {
  if (SERVICE_AREAS.some(area => area.id === id)) return 'service';
  if (PLACES.some(place => place.id === id)) return 'findings';
  return id === 'firms' || id === 'stores' ? 'detail' : 'grid';
}

// Use the rendered options for deep links and early input. Once hydrated,
// React handles changes, including the transition between result layouts.
const earlyFilter = `(() => {
  const stage = document.currentScript.closest('[data-work-stage]');
  const select = stage.querySelector('select');
  const url = new URL(location.href);
  const apply = () => {
    stage.dataset.filter = select.value;
    stage.dataset.layout = select.selectedOptions[0].dataset.layout || 'grid';
  };
  select.value = url.searchParams.get('filter') || 'all';
  if (!select.value) select.value = 'all';
  apply();
  select.onchange = () => {
    if (select.value === 'all') url.searchParams.delete('filter');
    else url.searchParams.set('filter', select.value);
    history.replaceState(history.state, '', url);
    apply();
  };
})();`;

function savedFilter(): FilterId {
  const asked = new URLSearchParams(window.location.search).get('filter');
  return FILTERS.find((item) => item.id === asked)?.id ?? 'all';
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
  const selectRef = useRef<HTMLSelectElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<number | null>(null);
  const prevRectsRef = useRef<Map<HTMLElement, DOMRect> | null>(null);
  const flipAnimsRef = useRef<Animation[]>([]);
  // The cover's height before a choice, while it is on screen: the project links above the
  // filters leave or return, and the cover eases to its new height instead of cutting.
  const coverRef = useRef<number | null>(null);
  const coverAnimsRef = useRef<Animation[]>([]);

  const layout = layoutFor(filter);
  const service = layout === 'service';

  useEffect(() => {
    return () => {
      flipAnimsRef.current.forEach((anim) => anim.cancel());
      flipAnimsRef.current = [];
      coverAnimsRef.current.forEach((anim) => anim.cancel());
    };
  }, []);

  useLayoutEffect(() => {
    if (selectRef.current) selectRef.current.onchange = null;
    // Skip the intermediate server-snapshot pass before useSyncExternalStore commits savedFilter().
    if (filter !== savedFilter()) return;
    const url = new URL(window.location.href);
    const values = url.searchParams.getAll('filter');
    if (values.length > 1 || (values.length && filter === 'all')) {
      if (filter === 'all') url.searchParams.delete('filter');
      else url.searchParams.set('filter', filter);
      window.history.replaceState(window.history.state, '', url);
    }
    const stage = document.getElementById('work-stage');
    if (stage) {
      stage.setAttribute('data-filter', filter);
      stage.setAttribute('data-layout', layout);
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
    const target = selectRef.current;
    if (anchor !== null && target) {
      const shift = target.getBoundingClientRect().top - anchor;
      if (Math.abs(shift) > 0.5) {
        window.scrollBy({ top: shift, behavior: 'instant' });
        getLenis()?.scrollTo(window.scrollY, { immediate: true, force: true });
      }
      barResidual = anchor - target.getBoundingClientRect().top;
    }

    const prevRects = prevRectsRef.current;
    prevRectsRef.current = null;
    if ((!prevRects && Math.abs(barResidual) <= 1) || prefersReducedMotion()) return;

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
  }, [filter, layout]);

  const choose = (id: FilterId) => {
    if (id === filter) return;
    anchorRef.current = selectRef.current!.getBoundingClientRect().top;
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
    window.history.replaceState(window.history.state, '', url);
    window.dispatchEvent(new Event(FILTER_EVENT));
  };

  const selected = FILTERS.find(entry => entry.id === filter)!;
  return (
    <>
      <div ref={barRef} className={`container ${styles.bar}`} data-work-filter={filter}>
        <label className={styles.filter}>
          Filter case studies
          <span>
            <select ref={selectRef} value={filter} onChange={event => choose(event.target.value as FilterId)}
              aria-controls="work-results">
              <option value="all">{SECTORS[0].label}</option>
              {groups.map(group => (
                <optgroup key={group.label} label={group.label}>
                  {group.choices.map(({ id, label }) => <option key={id} value={id} data-layout={layoutFor(id)}>{label}</option>)}
                </optgroup>
              ))}
            </select>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </label>
        <script dangerouslySetInnerHTML={{ __html: earlyFilter }} />
        <p className="sr-only" role="status">{'status' in selected ? selected.status : selected.label}</p>
      </div>
      <div id="work-results" ref={resultsRef} className={styles.results} data-work-results="">
        <ServiceContext value={service ? filter : null}>{children}</ServiceContext>
      </div>
    </>
  );
}
