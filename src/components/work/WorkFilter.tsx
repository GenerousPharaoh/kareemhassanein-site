'use client';

import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { PLACES, SERVICE_AREAS, type PlaceId, type ServiceId } from '@/content/workFilters';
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
  const active = groups.find((group) => group.choices.some(({ id }) => id === filter))?.id;
  const expanded = open === undefined ? active : open;
  const layout = active === 'findings' ? 'findings' : active === 'services' ? 'service'
    : filter === 'firms' || filter === 'stores' ? 'detail' : 'grid';

  const choose = (id: FilterId) => {
    if (id === filter) return;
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
    <button key={id} type="button" className={styles.chip} aria-pressed={filter === id} onClick={() => choose(id)}>
      {label}
    </button>
  );

  return (
    <>
      <div className={`container ${styles.bar}`} data-work-filter={filter}>
        <div className={styles.options} role="group" aria-label="Filter case studies">
          {SECTORS.map(chip)}
          <div className={styles.groups}>
            {groups.map((group) => (
              <button key={group.id} type="button" className={styles.toggle}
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
          <div key={group.id} className={styles.drawer} inert={expanded !== group.id}>
            <div className={styles.clip}>
              <div id={`work-${group.id}`} role="group" aria-label={group.label} className={styles.findings}>
                {group.choices.map(chip)}
              </div>
            </div>
          </div>
        ))}
        <p className="sr-only" role="status">{status}</p>
      </div>
      <div className={styles.results} data-filter={filter} data-layout={layout}>
        <ServiceContext value={active === 'services' ? filter : null}>{children}</ServiceContext>
      </div>
    </>
  );
}
