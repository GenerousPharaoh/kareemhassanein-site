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
        <div className={s.side}>
          <h2 id="compare-h" className={s.title}>{title}</h2>
          <div className={s.sites} role="group" aria-label="Choose a site">
            {pairs.map((p, i) => (
              <button key={p.id} type="button" className={s.site} aria-pressed={i === current} onClick={() => { setCurrent(i); setChosen(true); }}>
                <span className={s.name}>{p.name}</span>
                <span className={s.note}>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={s.stage}>
          {/* One frame for every site, so the page below never moves; a new line for each site, so each
              comparison starts from the middle */}
          <div className={s.frame} key={pair.id}>
            <BeforeAfter before={pair.before} after={pair.after} label={pair.label} sizes="(min-width: 1320px) 1120px, (min-width: 900px) 68vw, 94vw" demo={!chosen} caption={false} />
          </div>
          <p className={s.caption}>{pair.label}</p>
        </div>
      </div>
    </section>
  );
}
