'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { PhoneFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { GalleryViewer, type ZoomItem } from '@/components/work/GalleryViewer';
import { paletteVars } from '@/lib/palette';
import type { Palette } from '@/content/cases';
import type { Loop, Still } from '@/lib/media';
import { preparePreview } from './preparePreview';
import s from './WorkMosaic.module.css';

export type MosaicItem = {
  slug: string;
  name: string;
  short: string;
  intro: string;
  kind: string;
  palette: Palette;
  detail: string;
  screens: ZoomItem[];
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
  const index = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const choose = (i: number) => setPending(i === current ? null : i);
  const [failed, setFailed] = useState<number | null>(null);

  // An index entry stays a direct case link on a failed connection or without JavaScript.
  // Hold the previous pair of screens until both new frames can be painted together.
  useEffect(() => {
    if (pending === null || !next.current) return;
    return preparePreview(next.current, () => {
      window.history.replaceState({ ...window.history.state, [KEY]: items[pending].slug }, '');
      window.dispatchEvent(new Event(CHANGE));
      setPending(null);
    }, () => {
      setFailed(pending);
      setPending(null);
    });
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
                  <div className={s.media} data-case-preview={item.slug}
                    onPointerDown={(e) => {
                      if (e.isPrimary && e.pointerType !== 'mouse') gesture.current = { x: e.clientX, y: e.clientY };
                    }}
                    onPointerMove={(e) => {
                      const start = gesture.current;
                      if (!start || !e.isPrimary) return;
                      const dx = Math.abs(e.clientX - start.x);
                      // After a horizontal gesture, the tap belongs to the stage, not the case link.
                      if (dx > 10 && dx > Math.abs(e.clientY - start.y)) e.currentTarget.setPointerCapture(e.pointerId);
                    }}
                    onPointerCancel={() => { gesture.current = null; }}
                    onPointerUp={(e) => {
                      const start = gesture.current;
                      gesture.current = null;
                      if (!start || !e.isPrimary || selected === null) return;
                      const dx = e.clientX - start.x;
                      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(e.clientY - start.y) * 1.5) return;
                      choose((current + (dx < 0 ? 1 : -1) + items.length) % items.length);
                    }}>
                    <Link href={`/work/${item.slug}`} className={s.art} aria-label={item.name} tabIndex={-1}>
                      <div className={s.browser} data-browser-frame><Screen media={item.desktop} /></div>
                      <PhoneFrame className={s.phone}><Screen media={item.phone} /></PhoneFrame>
                    </Link>
                  </div>
                  <div className={s.caption}>
                    <div className={s.description}>
                      <p className={s.kind}>{item.kind}</p>
                      <h3>{item.name}</h3>
                      <p className={s.intro}>{item.intro}</p>
                    </div>
                    <GalleryViewer items={item.screens}>
                      <a className={s.detail} href={item.screens[0].src} data-zoom={item.screens[0].key}
                        target="_blank" rel="noopener" aria-haspopup="dialog">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5M7.5 10.5h6m-3-3v6" />
                        </svg>
                        <span>{item.detail}</span>
                      </a>
                    </GalleryViewer>
                    <Link href={`/work/${item.slug}`} className={s.link} aria-label={`Read the case: ${item.name}`}>
                      Read the case<Arrow />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div className={s.index} ref={index} role="group" aria-label="Choose a project" onKeyDown={(e) => {
            if (e.altKey || e.metaKey || e.ctrlKey) return;
            const controls = Array.from(index.current!.querySelectorAll<HTMLElement>('a,button'));
            const from = controls.indexOf(e.target as HTMLElement);
            if (from < 0) return;
            const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            const to = e.key === 'Home' ? 0 : e.key === 'End' ? controls.length - 1
              : step ? (from + step + controls.length) % controls.length : -1;
            if (to < 0) return;
            e.preventDefault();
            controls[to].focus({ preventScroll: true });
            if (controls[to].tagName === 'BUTTON') choose(to);
          }}>
            {items.map((item, i) => {
              const label = <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.thumbnail} width="160" height="100" loading="lazy" decoding="async" alt="" />
                <span>{item.short}</span>
              </>;
              return selected === null || failed === i
                ? <a key={item.slug} href={`/work/${item.slug}`} className={s.choice}>{label}</a>
                : <button key={item.slug} type="button" className={s.choice} aria-pressed={i === current}
                    aria-controls="project-screen" data-loading={pending === i || undefined}
                    onClick={() => choose(i)}>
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
