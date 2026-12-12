'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { PhoneFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { GalleryViewer, type ZoomItem } from '@/components/work/GalleryViewer';
import { paletteVars } from '@/lib/palette';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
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
function select(slug: string) {
  window.history.replaceState({ ...window.history.state, [KEY]: slug }, '');
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(update: () => void) {
  window.addEventListener('popstate', update);
  window.addEventListener(CHANGE, update);
  return () => {
    window.removeEventListener('popstate', update);
    window.removeEventListener(CHANGE, update);
  };
}

type Turn = { from: number; to: number; direction: number };

// Cut three staggered leaves out of the real moving screen. The phone and
// caption each turn on a second axis. The old project stays intact beneath.
function turnPage(page: HTMLElement, index: HTMLElement, { from, direction }: Turn) {
  const cut = (a: number, b: number, c: number) => {
    const [edge, top, centre, bottom] = [100, a, b, c].map(v => (direction > 0 ? v : 100 - v) + '%');
    return { clipPath: `polygon(${edge} 0, ${top} 0, ${top} 34%, ${centre} 34%, ${centre} 67%, ${bottom} 67%, ${bottom} 100%, ${edge} 100%)` };
  };
  const timing = { duration: 560, easing: 'cubic-bezier(.54,.06,.18,1)', fill: 'both' } as const;
  // All tracks share an end time, so reversing a turn rewinds them together.
  const track = (node: Element, frames: Keyframe[], delay: number, duration: number, easing: string = timing.easing) =>
    node.animate(frames, { ...timing, delay, duration, endDelay: timing.duration - delay - duration, easing });
  const previous = page.parentElement!.querySelector(`[data-outgoing] .${s.caption}`)!;
  const forward = 'inset(100% 0 0 0)';
  const back = 'inset(0 0 100% 0)';
  const animations = [
    page.querySelector(`.${s.media}`)!.animate([cut(100, 100, 100), cut(28, 49, 71), cut(0, 0, 0)], timing),
    page.querySelector(`.${s.browser} > *`)!.animate([
      { transform: `translateX(${direction * 2}%) scale(1.05)` }, { transform: 'none' },
    ], timing),
    track(page.querySelector(`.${s.phone}`)!, [
      { clipPath: direction > 0 ? forward : back }, { clipPath: 'inset(-40%)' },
    ], 130, 395),
    // Clear the old copy as a unit before changing the paper underneath it.
    // The heading, description and links always belong to the same project.
    track(previous, [
      { opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${direction * 8}px)` },
    ], 0, 140, 'ease-in'),
    track(page.querySelector(`.${s.panel}`)!, [
      { clipPath: direction > 0 ? back : forward }, { clipPath: 'inset(0)' },
    ], 112, 166),
    track(page.querySelector(`.${s.caption}`)!, [
      { opacity: 0, transform: `translateY(${-direction * 10}px)` }, { opacity: 1, transform: 'none' },
    ], 246, 288, 'cubic-bezier(.16,.75,.2,1)'),
  ];
  const marker = index.querySelector<HTMLElement>(`.${s.marker}`);
  if (marker?.offsetWidth) {
    const dx = index.children[from].getBoundingClientRect().left - marker.getBoundingClientRect().left;
    animations.push(marker.animate([{ translate: `${dx}px 0` }, { translate: '0 0' }], timing));
  }
  return animations;
}

export function WorkMosaic({ items }: { items: MosaicItem[] }) {
  const selected = useSyncExternalStore(subscribe, client, server);
  const current = Math.max(0, items.findIndex(({ slug }) => slug === selected));
  const [pending, setPending] = useState<Turn | null>(null);
  const [turn, setTurn] = useState<Turn | null>(null);
  const animations = useRef<Animation[]>([]);
  const page = useRef<HTMLElement>(null);
  const next = useRef<HTMLElement>(null);
  const index = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const choose = (i: number, direction = Math.sign(i - current)) => {
    // Turning straight back reuses both decoded compositions and their
    // current masks, even partway through the first animation.
    if (turn && (i === turn.from || i === turn.to)) {
      setPending(null);
      if (i !== current) {
        animations.current.forEach(animation => animation.reverse());
        select(items[i].slug);
      }
      return;
    }
    setPending(i === current ? null : { from: current, to: i, direction });
  };
  const [failed, setFailed] = useState<number | null>(null);

  // An index entry stays a direct case link on a failed connection or without JavaScript.
  // Hold the previous pair of screens until both new frames can be painted together.
  useEffect(() => {
    if (pending === null || !next.current) return;
    return preparePreview(next.current, () => {
      // Commit the prepared article, history and inert underlay in one paint.
      flushSync(() => {
        setTurn(prefersReducedMotion() || !Element.prototype.animate ? null : pending);
        setFailed(previous => previous === pending.to ? null : previous);
        select(items[pending.to].slug);
        setPending(null);
      });
    }, () => {
      setFailed(pending.to);
      setPending(null);
    });
  }, [items, pending]);

  useLayoutEffect(() => {
    if (!turn || !page.current || !index.current) return;
    const running = turnPage(page.current, index.current, turn);
    animations.current = running;
    running[0].onfinish = () => setTurn(null);
    const unsubscribe = subscribeMotionPreference(() => { if (prefersReducedMotion()) setTurn(null); });
    return () => {
      unsubscribe();
      running[0].onfinish = null;
      running.forEach(animation => animation.cancel());
    };
  }, [turn]);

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
              const preparing = i === pending?.to;
              const top = i === turn?.to;
              if (i !== current && !preparing && !top && i !== turn?.from) return null;
              return (
                <article key={item.slug} ref={preparing ? next : top ? page : undefined} className={s.feature}
                  data-case-card data-pending={preparing || undefined} inert={i !== current}
                  data-top={top || undefined} data-outgoing={i !== current && !preparing || undefined}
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
                      const step = dx < 0 ? 1 : -1;
                      choose(((pending?.to ?? current) + step + items.length) % items.length, step);
                    }}>
                    <Link href={`/work/${item.slug}`} className={s.art} aria-label={item.name} tabIndex={-1}>
                      <div className={s.browser} data-browser-frame><Screen media={item.desktop} /></div>
                      <PhoneFrame className={s.phone}><Screen media={item.phone} /></PhoneFrame>
                    </Link>
                  </div>
                  <div className={s.panel}>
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
            if (controls[to].tagName === 'BUTTON') choose(to, step || Math.sign(to - current));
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
                    aria-controls="project-screen" data-loading={pending?.to === i || undefined}
                    onClick={() => choose(i)}>
                    {label}
                    {i === (turn?.to ?? current) && <span aria-hidden="true" className={s.marker} />}
                  </button>;
            })}
          </div>
          <p className="sr-only" role="status">{items[current].name}. {items[current].intro}</p>
        </div>
      </div>
    </section>
  );
}
