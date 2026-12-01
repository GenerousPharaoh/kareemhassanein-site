'use client';

import { useEffect, useRef, useState } from 'react';
import { BeforeAfter } from '@/components/media/BeforeAfter';
import type { Still } from '@/lib/media';
import s from './Compare.module.css';

export type ComparePair = { id: string; name: string; label: string; before: Still; after: Still };

/**
 * Keep the current comparison in place until both images of the requested site are decoded.
 */
export function Compare({ pairs, title }: { pairs: ComparePair[]; title: string }) {
  const [{ current, pending }, setSelection] = useState<{ current: number; pending: number | null }>({ current: 0, pending: null });
  const pendingFrame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pending === null || !pendingFrame.current) return;
    let active = true;
    const images = Array.from(pendingFrame.current.querySelectorAll('img'));
    const finish = (ready: boolean) => {
      if (!active) return;
      setSelection((state) => state.pending === pending
        ? { current: ready ? pending : state.current, pending: null }
        : state);
    };
    void Promise.all(images.map((image) => image.decode())).then(() => finish(true), () => finish(false));
    return () => { active = false; };
  }, [pending]);

  return (
    <section className={s.compare} aria-labelledby="compare-h" data-theme="dark">
      <div className={`container ${s.inner}`}>
        <div className={s.side}>
          <h2 id="compare-h" className={s.title}>{title}</h2>
          <div className={s.sites} role="group" aria-label="Choose a site">
            {pairs.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={s.site}
                aria-pressed={i === current}
                onClick={() => setSelection({ current, pending: i === current ? null : i })}
              >
                <span className={s.name}>{p.name}</span>
                <span className={s.note}>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={s.stage} aria-busy={pending !== null}>
          {pairs.map((pair, i) => {
            if (i !== current && i !== pending) return null;
            const preparing = i !== current;
            return (
              <div className={s.frame} key={pair.id} ref={preparing ? pendingFrame : undefined} data-pending={preparing || undefined} inert={preparing}>
                <BeforeAfter before={pair.before} after={pair.after} label={pair.label} sizes="(min-width: 1320px) 1120px, (min-width: 900px) 68vw, 94vw" eager={preparing} caption={false} />
              </div>
            );
          })}
          <p className={s.caption}>{pairs[current].label}</p>
        </div>
      </div>
    </section>
  );
}
