'use client';

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { getLenis } from '@/components/site/SmoothScroll';
import { captureImage, moveCapture, type GalleryMotion } from './galleryMotion';
import s from './GalleryViewer.module.css';

export type ZoomItem = { key: string; src: string; thumbnail: string; alt: string; caption?: string; width: number; height: number };

const directions = [
  { key: 'ArrowLeft', label: 'Pan left', angle: 180, x: -1, y: 0 },
  { key: 'ArrowUp', label: 'Pan up', angle: -90, x: 0, y: -1 },
  { key: 'ArrowDown', label: 'Pan down', angle: 90, x: 0, y: 1 },
  { key: 'ArrowRight', label: 'Pan right', angle: 0, x: 1, y: 0 },
];

/** Full captures and their index load only after opening the viewer. Native dialog owns focus. */
export function GalleryViewer({ items, children }: { items: ZoomItem[]; children: ReactNode }) {
  const [index, setIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [failed, setFailed] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);
  const [loaded, setLoaded] = useState('');
  const [preview, setPreview] = useState<string>();
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const panControls = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLAnchorElement | null>(null);
  const motion = useRef<GalleryMotion | undefined>(undefined);
  const closing = useRef(false);
  const requested = useRef(0);
  const shown = useRef<number | null>(null);
  const run = useRef(0);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const swiped = useRef(false);
  const uid = useId();
  const open = index !== null;
  const item = index !== null ? items[index] : null;

  const dismiss = () => {
    run.current += 1;
    shown.current = null;
    setPending(null);
    setFailed(null);
    setError('');
    setIndex(null);
  };
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    run.current += 1;
    if (motion.current?.reverseOpening?.(dismiss)) return;
    motion.current?.cancel();
    const source = opener.current?.dataset.zoom === item?.key ? opener.current : null;
    motion.current = moveCapture(dialog.current!, viewport.current!, source, dismiss);
  };

  const pan = ({ x, y }: typeof directions[number]) => {
    const area = viewport.current!;
    motion.current?.cancel();
    area.scrollBy({ left: x * area.clientWidth * .65, top: y * area.clientHeight * .65,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  };

  const zoom = (event?: MouseEvent<HTMLButtonElement>) => {
    if (closing.current || (swiped.current && event?.detail)) return;
    const area = viewport.current!;
    const button = area.querySelector('button')!;
    const before = button.getBoundingClientRect();
    motion.current?.cancel();
    const x = event?.detail ? (event.clientX - before.left) / before.width : 0.5;
    const y = event?.detail ? (event.clientY - before.top) / before.height : 0.5;
    // Lay out the full capture first, then centre the selected pixel before
    // painting. Native scrolling clamps at the edges and owns touch panning.
    flushSync(() => setExpanded(!expanded));
    area.scrollTo({
      left: expanded ? 0 : button.offsetWidth * x - area.clientWidth / 2,
      top: expanded ? 0 : button.offsetHeight * y - area.clientHeight / 2,
      behavior: 'instant',
    });
    if (prefersReducedMotion() || !button.animate) return;
    const after = button.getBoundingClientRect();
    const animation = button.animate([
      { transform: `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${before.width / after.width})` },
      { transform: 'none' },
    ], { duration: 320, easing: 'cubic-bezier(.2,.75,.2,1)' });
    motion.current = { cancel: () => animation.cancel() };
  };

  const choose = async (next: number, retry = false, step?: number) => {
    if (closing.current) return;
    if (next === requested.current && !retry && failed !== next) return;
    // Swipes and arrows keep their direction when wrapping past either end.
    const arrival = next === shown.current ? 0 : step ?? Math.sign(next - requested.current);
    requested.current = next;
    const mine = ++run.current;
    setPending(next);
    setFailed(null);
    setError('');
    const image = new Image();
    image.src = items[next].src;
    let timer = 0;
    try {
      // Keep the current capture visible while its replacement decodes, even on a slow phone.
      await Promise.race([image.decode(), new Promise<never>((_, reject) => { timer = window.setTimeout(() => reject(new Error('timeout')), 12000); })]);
      if (run.current !== mine || shown.current === null) return;
      setDirection(arrival);
      setLoaded(items[next].src);
      if (next !== shown.current) {
        motion.current?.cancel();
        if (panControls.current?.contains(document.activeElement)) {
          viewport.current?.querySelector('button')?.focus({ preventScroll: true });
        }
        setExpanded(false);
        setPreview(undefined);
      }
      shown.current = next;
      setIndex(next);
      setPending(null);
      setFailed(null);
      setError('');
    } catch {
      if (run.current !== mine || shown.current === null) return;
      requested.current = shown.current;
      setPending(null);
      setFailed(next);
      setError('That screen could not load. Please try again.');
    } finally { window.clearTimeout(timer); }
  };
  const move = (step: number) => void choose((requested.current + step + items.length) % items.length, false, step);
  const retryImage = () => {
    if (failed === null) return;
    const rail = strip.current;
    const thumb = rail?.querySelectorAll<HTMLButtonElement>('button')[failed];
    // The failed destination may differ from the image still on screen. Its persistent
    // thumbnail keeps focus while the temporary error action is removed for loading.
    if (rail && thumb && thumb.offsetWidth) {
      rail.scrollTo({ left: thumb.offsetLeft - rail.clientWidth / 2 + thumb.offsetWidth / 2, behavior: 'instant' });
      thumb.focus({ preventScroll: true });
    } else viewport.current?.querySelector('button')?.focus({ preventScroll: true });
    void choose(failed, true);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const el = dialog.current;
    if (!el) return;
    const root = document.documentElement;
    const before = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    // Reserve space only when the page actually has a non-overlay scrollbar.
    if (window.innerWidth > root.clientWidth) root.style.setProperty('scrollbar-gutter', 'stable');
    root.style.setProperty('overflow', 'hidden');
    const lenis = getLenis();
    const resumeScroll = !!lenis && !lenis.isStopped;
    lenis?.stop();
    el.showModal();
    motion.current = moveCapture(el, viewport.current!, opener.current);
    const unsubscribe = subscribeMotionPreference(() => {
      if (!prefersReducedMotion()) return;
      motion.current?.cancel();
      if (closing.current) dismiss();
    });
    return () => {
      unsubscribe();
      motion.current?.cancel();
      run.current += 1;
      shown.current = null;
      el.close();
      root.style.setProperty('overflow', before.overflow);
      root.style.setProperty('scrollbar-gutter', before.gutter);
      const currentLenis = getLenis();
      if (resumeScroll || currentLenis !== lenis) currentLenis?.start();
      if (opener.current?.isConnected) opener.current.focus({ preventScroll: true });
    };
  }, [open]);

  useLayoutEffect(() => {
    viewport.current?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const rail = strip.current;
    const thumb = rail?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!rail || !thumb) return;
    rail.scrollTo({ left: thumb.offsetLeft - rail.clientWidth / 2 + thumb.offsetWidth / 2, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [index]);

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-zoom]');
    if (!link) return;
    const next = items.findIndex((candidate) => candidate.key === link.dataset.zoom);
    if (next < 0) return;
    event.preventDefault();
    closing.current = false;
    setPreview(captureImage(link)?.currentSrc);
    opener.current = link;
    shown.current = next;
    setDirection(0);
    setLoaded('');
    setExpanded(false);
    setIndex(next);
    void choose(next, true);
  };

  return <div onClick={onClick}>
    {children}
    <dialog ref={dialog} className={s.dialog} data-lenis-prevent aria-labelledby={item ? `${uid}-caption` : undefined}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClose={() => { if (!dialog.current?.open) dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }} onKeyDown={(event) => {
      const direction = directions.find(({ key }) => key === event.key);
      if (expanded && direction && (viewport.current?.contains(event.target as Node) || panControls.current?.contains(event.target as Node))) {
        event.preventDefault();
        pan(direction);
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); }
      if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); void choose(event.key === 'Home' ? 0 : items.length - 1); }
    }}>
      {item && <div className={s.viewer} data-lenis-prevent>
        <div className={s.toolbar}>
          <p id={`${uid}-caption`} className={s.caption}>{item.caption ?? `Screen ${index! + 1} of ${items.length}`}</p>
          <button type="button" className={s.control} onClick={close} aria-label="Close image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg></button>
        </div>
        <div ref={viewport} className={s.viewport} data-expanded={expanded || undefined} aria-busy={pending !== null} onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          if (event.pointerType !== 'mouse' && !expanded) gesture.current = { x: event.clientX, y: event.clientY };
          swiped.current = false;
        }} onPointerUp={(event) => {
          const start = gesture.current;
          gesture.current = null;
          if (!start || expanded) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.5) { swiped.current = true; move(dx < 0 ? 1 : -1); }
        }} onPointerCancel={() => { gesture.current = null; }}>
          <button type="button" className={s.imageButton}
            style={{ '--capture-width': `${item.width}px`, '--capture-ratio': item.width / item.height } as CSSProperties}
            aria-label={expanded ? 'Fit image to screen' : 'View image at full size'} aria-pressed={expanded} onClick={zoom}
            aria-describedby={expanded ? `${uid}-pan` : undefined}
            onPointerDown={(event) => {
              if (!expanded || event.pointerType !== 'mouse' || event.button !== 0 || closing.current) return;
              motion.current?.cancel();
              const area = viewport.current!;
              drag.current = { x: event.clientX, y: event.clientY, left: area.scrollLeft, top: area.scrollTop };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (!swiped.current && Math.hypot(dx, dy) < 4) return;
              swiped.current = true;
              viewport.current!.scrollTo({ left: start.left - dx, top: start.top - dy, behavior: 'instant' });
            }}
            onLostPointerCapture={() => { drag.current = null; }}>
            {/* A small version fills the same space while the full capture arrives. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview || item.thumbnail} alt="" width={item.width} height={item.height} className={s.placeholder} aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={item.src} src={loaded === item.src ? item.src : undefined} alt={item.alt} width={item.width} height={item.height} className={s.image} data-ready={loaded === item.src || undefined} onError={() => {
              if (shown.current !== index) return;
              setLoaded('');
              setFailed(index);
              setError('That screen could not load. Please try again.');
            }} style={{ '--image-direction': direction } as CSSProperties} />
          </button>
        </div>
        <div className={s.bottom}>
          {error && <div className={s.error} role="alert"><p>{error}</p>{failed !== null && <button type="button" className={s.retry} onClick={retryImage}>Retry image</button>}</div>}
          {expanded && <div ref={panControls} className={s.pan} role="group" aria-label="Pan image">
            <span id={`${uid}-pan`}>Pan<span className="sr-only"> by dragging the image or using the arrow keys on it.</span></span>
            {directions.map(direction => (
              <button key={direction.key} type="button" aria-label={direction.label}
                onClick={() => pan(direction)}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path transform={`rotate(${direction.angle} 12 12)`}
                    d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </div>}
          <div ref={strip} className={s.strip} role="group" aria-label="Choose a screen" hidden={expanded}>
            {items.map((screen, i) => <button key={screen.key} className={s.thumb} type="button" aria-label={`Screen ${i + 1}: ${screen.alt}`} aria-current={index === i ? 'true' : undefined} data-pending={pending === i || undefined} onClick={() => void choose(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={screen.thumbnail} alt="" width={screen.width} height={screen.height} loading="lazy" />
            </button>)}
          </div>
          <div className={s.foot}>
            <button type="button" className={s.textButton} onClick={() => move(-1)}><span aria-hidden="true">←</span> Previous screen</button>
            <button type="button" className={s.textButton} aria-pressed={expanded} onClick={() => zoom()}>{expanded ? 'Fit to screen' : 'Full size'}</button>
            <button type="button" className={s.textButton} onClick={() => move(1)}>Next screen <span aria-hidden="true">→</span></button>
          </div>
        </div>
        <p className="sr-only" role="status">{pending !== null ? `Loading screen ${pending + 1}.` : `Screen ${index! + 1} of ${items.length}. ${item.alt}`}</p>
      </div>}
    </dialog>
  </div>;
}
