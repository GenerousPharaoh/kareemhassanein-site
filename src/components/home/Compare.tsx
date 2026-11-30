'use client';

import { useState } from 'react';
import { BeforeAfter } from '@/components/media/BeforeAfter';
import type { Still } from '@/lib/media';
import s from './Compare.module.css';

export type ComparePair = { id: string; name: string; label: string; before: Still; after: Still };

/**
 * The same page before and after, one site at a time. The names choose the site; the line is dragged
 * across the picture, and sweeps once by itself the first time it is on screen.
 */
export function Compare({ pairs, title }: { pairs: ComparePair[]; title: string }) {
  const [current, setCurrent] = useState(0);
  // The line shows how it works once, on the first site, before anything has been chosen
  const [chosen, setChosen] = useState(false);
  const pair = pairs[current];

  return (
    <section className={s.compare} aria-labelledby="compare-h" data-theme="dark">
      <div className={`container ${s.inner}`}>
        <div className={s.head}>
          <h2 id="compare-h" className={s.title}>{title}</h2>
          <div className={s.sites} role="group" aria-label="Choose a site">
            {pairs.map((p, i) => (
              <button key={p.id} type="button" className={s.site} aria-pressed={i === current} onClick={() => { setCurrent(i); setChosen(true); }}>
                {p.name}
              </button>
            ))}
          </div>
        </div>
        {/* A new line for each site, so each comparison starts from the middle */}
        <div className={s.stage} key={pair.id}>
          <BeforeAfter before={pair.before} after={pair.after} label={pair.label} sizes="(min-width: 1320px) 1180px, 94vw" demo={!chosen} />
        </div>
      </div>
    </section>
  );
}
