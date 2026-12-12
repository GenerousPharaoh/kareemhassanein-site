'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { BeforeAfter } from '@/components/media/BeforeAfter';
import { DevicePicker } from '@/components/media/DevicePicker';
import type { Pair } from '@/content/cases';
import { preparePreview } from './preparePreview';
import s from './Compare.module.css';

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export type ComparePair = { id: string; name: string; desktop: Pair; phone?: Pair };

function Comparison({ pair, preparing }: { pair: ComparePair; preparing: boolean }) {
  const [position, setPosition] = useState(50);
  const { desktop, phone } = pair;
  const control = { position, onSlide: setPosition, eager: preparing, caption: false };

  return (
    <>
      <div className={s.screens}>
        <div className={s.desktop}>
          <BeforeAfter {...desktop} {...control} sizes={phone ? '(min-width: 900px) 54vw, 94vw' : '(min-width: 900px) 70vw, 94vw'} />
        </div>
        {phone && (
          <div className={s.phone}>
            <BeforeAfter {...phone} {...control} sizes="(min-width: 700px) 17vw, 255px" />
          </div>
        )}
      </div>
      <div className={s.tools}>
        <div className={s.views} role="group" aria-label={pair.name}>
          <button type="button" aria-pressed={position === 100} onClick={() => setPosition(100)}>Before</button>
          <button type="button" aria-pressed={position > 0 && position < 100} onClick={() => setPosition(50)} aria-label="Before and after">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2v20M8 5H3v14h5m8 0h5V5h-5" />
            </svg>
          </button>
          <button type="button" aria-pressed={position === 0} onClick={() => setPosition(0)}>After</button>
        </div>
        {phone && <DevicePicker name={`compare-${pair.id}`} />}
        <Link href={`/work/${pair.id}#case-before-after`} className={s.read}>
          Read the case<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
        </Link>
      </div>
    </>
  );
}

/** Keep the current comparison in place until its replacement is ready to paint. */
export function Compare({ pairs, title }: { pairs: ComparePair[]; title: string }) {
  const [{ current, pending }, setSelection] = useState<{ current: number; pending: number | null }>({ current: 0, pending: null });
  const hydrated = useSyncExternalStore(subscribe, client, server);
  const [failed, setFailed] = useState<number | null>(null);
  const pendingFrame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pending === null || !pendingFrame.current) return;
    return preparePreview(pendingFrame.current, () => {
      setSelection({ current: pending, pending: null });
    }, () => {
      setFailed(pending);
      setSelection({ current, pending: null });
    });
  }, [current, pending]);

  return (
    <section className={s.compare} aria-labelledby="compare-h" data-theme="dark">
      <div className={`container ${s.inner}`}>
        <div className={s.side}>
          <h2 id="compare-h" className={s.title}>{title}</h2>
          <div className={s.sites} role="group" aria-label="Choose a site">
            {pairs.map((p, i) => {
              const label = <>
                <span className={s.name}>{p.name}</span>
                <span className={s.note}>{p.desktop.label}</span>
              </>;
              return !hydrated || failed === i
                ? <a key={p.id} href={`/work/${p.id}#case-before-after`} className={s.site}>{label}</a>
                : <button key={p.id} type="button" className={s.site} aria-pressed={i === current}
                    data-loading={pending === i || undefined}
                    onClick={() => setSelection({ current, pending: i === current ? null : i })}>
                    {label}
                  </button>;
            })}
          </div>
        </div>
        <div className={s.stage} aria-busy={pending !== null}>
          {pairs.map((pair, i) => {
            if (i !== current && i !== pending) return null;
            const preparing = i !== current;
            return (
              <div className={s.frame} key={pair.id} ref={preparing ? pendingFrame : undefined}
                data-pending={preparing || undefined} inert={preparing}>
                <Comparison pair={pair} preparing={preparing} />
              </div>
            );
          })}
          <p className={s.caption} role="status">{pairs[current].desktop.label}</p>
        </div>
      </div>
    </section>
  );
}
