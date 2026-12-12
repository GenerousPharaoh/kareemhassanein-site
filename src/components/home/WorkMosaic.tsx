'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { BrowserFrame, PhoneFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { paletteVars } from '@/lib/palette';
import type { Palette } from '@/content/cases';
import type { Loop, Still } from '@/lib/media';
import s from './WorkMosaic.module.css';

export type MosaicItem = {
  slug: string;
  name: string;
  short: string;
  intro: string;
  kind: string;
  palette: Palette;
  domain: string;
  desktop: Loop | Still;
  phone: Loop | Still;
  thumbnail: string;
};

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function Screen({ media }: { media: Still | Loop }) {
  if ('poster' in media) return <LoopVideo loop={media} hold={media.hold} />;
  return <Picture media={media} sizes={media.device === 'phone' ? '(max-width: 899px) 23vw, 180px' : '(max-width: 899px) 76vw, 52vw'} />;
}

// The choice belongs to this history entry. Back restores the project, and a new visit
// still opens on the storefront. Without hydration the index remains a list of case links.
const KEY = '__khSelectedCase';
const CHANGE = 'selected-case-change';
const client = (): string => window.history.state?.[KEY] ?? '';
const server = () => null;
function subscribe(update: () => void) {
  window.addEventListener('popstate', update);
  window.addEventListener(CHANGE, update);
  return () => {
    window.removeEventListener('popstate', update);
    window.removeEventListener(CHANGE, update);
  };
}

export function WorkMosaic({ items }: { items: MosaicItem[] }) {
  const selected = useSyncExternalStore(subscribe, client, server);
  const current = Math.max(0, items.findIndex(({ slug }) => slug === selected));
  const [pending, setPending] = useState<number | null>(null);
  const next = useRef<HTMLElement>(null);
  const [failed, setFailed] = useState<number | null>(null);

  // An index entry stays a direct case link on a failed connection or without JavaScript.
  // Hold the previous pair of screens until both new frames can be painted together.
  useEffect(() => {
    if (pending === null || !next.current) return;
    let cancelled = false;
    const images = Array.from(next.current.querySelectorAll('img'));
    for (const image of images) image.loading = 'eager';
    void Promise.all(images.map((image) => image.decode())).then(() => {
      if (cancelled) return;
      window.history.replaceState({ ...window.history.state, [KEY]: items[pending].slug }, '');
      window.dispatchEvent(new Event(CHANGE));
      setPending(null);
    }).catch(() => {
      if (cancelled) return;
      setFailed(pending);
      setPending(null);
    });
    return () => { cancelled = true; };
  }, [items, pending]);

  return (
    <section id="selected-work" className={s.work} aria-labelledby="work-h" data-theme="dark">
      <div className={`container ${s.inner}`}>
        <div className={s.head}>
          <h2 id="work-h">Selected work</h2>
          <Link href="/work" className={s.all}>All case studies<Arrow /></Link>
        </div>
        <div className={s.spread}>
          <div className={s.stage} id="project-screen" aria-busy={pending !== null}>
            {items.map((item, i) => {
              if (i !== current && i !== pending) return null;
              const preparing = i !== current;
              return (
                <article key={item.slug} ref={preparing ? next : undefined} className={s.feature}
                  data-case-card data-pending={preparing || undefined} inert={preparing}
                  style={paletteVars(item.palette)}>
                  <div className={s.media} data-case-preview={item.slug}>
                    <div className={s.art}>
                      <BrowserFrame domain={item.domain} className={s.browser}>
                        <Screen media={item.desktop} />
                      </BrowserFrame>
                      <PhoneFrame className={s.phone}>
                        <Screen media={item.phone} />
                      </PhoneFrame>
                    </div>
                  </div>
                  <div className={s.caption}>
                    <div>
                      <p className={s.kind}>{item.kind}</p>
                      <h3><Link href={`/work/${item.slug}`} className={s.link}>{item.name}</Link></h3>
                    </div>
                    <p className={s.intro}>{item.intro}</p>
                    <span className={s.arrow}><Arrow /></span>
                  </div>
                </article>
              );
            })}
          </div>
          <div className={s.index} role="group" aria-label="Choose a site">
            {items.map((item, i) => {
              const label = <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.thumbnail} width="80" height="50" loading="lazy" decoding="async" alt="" />
                <span>{item.short}</span>
              </>;
              return selected === null || failed === i
                ? <a key={item.slug} href={`/work/${item.slug}`} className={s.choice}>{label}</a>
                : <button key={item.slug} type="button" className={s.choice} aria-pressed={i === current}
                    aria-controls="project-screen" data-loading={pending === i || undefined}
                    onClick={() => setPending(i === current ? null : i)}>
                    {label}
                  </button>;
            })}
          </div>
          <p className="sr-only" role="status">{items[current].name}. {items[current].intro}</p>
        </div>
      </div>
    </section>
  );
}
