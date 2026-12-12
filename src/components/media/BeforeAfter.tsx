'use client';

import { useId, useLayoutEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import type { Still } from '@/lib/media';
import { Picture } from './Picture';
import styles from './BeforeAfter.module.css';

type Props = {
  before: Still;
  after: Still;
  label: string;
  /** Rendered width hint for both images. */
  sizes?: string;
  /** Load both images immediately when the reader selects a comparison. */
  eager?: boolean;
  /** Write the label under the picture; off where it is already written beside it. */
  caption?: boolean;
  /** Drive a second viewport with the same divider. */
  position?: number;
  onSlide?: (value: number) => void;
};

type Drag = { id: number; x: number; y: number; on: boolean };

function nearLabel(value: number, limits: { before: number; after: number }) {
  return value < limits.before ? 'before' : value > limits.after ? 'after' : '';
}

/**
 * Drag the line (or tap where it should go, or use the arrow keys) to wipe between the old page
 * and the new one. The stage takes the pointer; the range input underneath carries keyboard and
 * screen-reader access only, so the two never pull the line in different directions.
 */
export function BeforeAfter({ before, after, label, sizes = '(min-width: 1240px) 760px, 92vw', eager = false, caption = true, position, onSlide }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const drag = useRef<Drag | null>(null);
  const id = useId();
  const limits = useRef({ before: 0, after: 100 });
  const valueShown = useRef(50);

  // The hidden device has no width. Measure its labels when the screen is
  // revealed, and keep these limits off the pointer-move path.
  useLayoutEffect(() => {
    const st = stage.current;
    if (!st) return;
    const tags = st.querySelectorAll<HTMLElement>('[data-tag]');
    const observer = new ResizeObserver(() => {
      const width = st.clientWidth;
      if (!width) return;
      const before = 100 * (tags[0].offsetLeft + tags[0].offsetWidth + 10) / width;
      const after = 100 * (tags[1].offsetLeft - 10) / width;
      limits.current = { before, after };
      st.dataset.near = nearLabel(valueShown.current, limits.current);
    });
    observer.observe(st);
    tags.forEach((tag) => observer.observe(tag));
    return () => observer.disconnect();
  }, []);

  // The position lives in a CSS variable set directly, so the line keeps up with a finger
  // without waiting for React to render.
  const paint = (value: number) => {
    const st = stage.current;
    const input = range.current;
    if (!st || !input) return;
    const v = Math.max(0, Math.min(100, value));
    st.style.setProperty('--pos', `${v}%`);
    input.value = String(Math.round(v));
    input.setAttribute('aria-valuetext', `${Math.round(v)}% before shown`);
    valueShown.current = v;
    st.dataset.near = nearLabel(v, limits.current);
  };

  useLayoutEffect(() => {
    if (position !== undefined && position !== valueShown.current) paint(position);
  }, [position]);

  const show = (value: number) => {
    const v = Math.max(0, Math.min(100, value));
    paint(v);
    onSlide?.(v);
  };

  const fromX = (clientX: number) => {
    const r = stage.current?.getBoundingClientRect();
    if (r) show(((clientX - r.left) / r.width) * 100);
  };

  const end = (el: HTMLDivElement) => {
    drag.current = null;
    delete el.dataset.dragging;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary) return;
    const mouse = e.pointerType === 'mouse';
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: mouse };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (mouse) {
      e.currentTarget.dataset.dragging = '';
      fromX(e.clientX);
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.on) {
      // A touch becomes a drag only once it moves sideways more than up or down; otherwise the
      // page scrolls and the line stays where it is.
      const dx = Math.abs(e.clientX - d.x);
      if (dx < 6 || dx < Math.abs(e.clientY - d.y)) return;
      d.on = true;
      e.currentTarget.dataset.dragging = '';
    }
    fromX(e.clientX);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    // A tap that never became a drag moves the line to where it landed
    if (!d.on) fromX(e.clientX);
    end(e.currentTarget);
  };

  return (
    <figure className={styles.figure} data-device={after.device}>
      <div
        data-edge={position === 0 || position === 100 || undefined}
        ref={stage}
        className={styles.stage}
        style={{ ['--pos' as string]: '50%' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={(e) => end(e.currentTarget)}
        onLostPointerCapture={(e) => end(e.currentTarget)}
      >
        <Picture media={before} sizes={sizes} eager={eager} className={styles.before} />
        <div className={styles.after}>
          <Picture media={after} sizes={sizes} eager={eager} />
        </div>
        <span className={styles.divider} aria-hidden="true">
          <span className={styles.line} />
          <span className={styles.handle}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M7.5 5 3 10l4.5 5M12.5 5 17 10l-4.5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
        <span className={`${styles.tag} ${styles.tagBefore}`} data-tag="before" aria-hidden="true">
          Before
        </span>
        <span className={`${styles.tag} ${styles.tagAfter}`} data-tag="after" aria-hidden="true">
          After
        </span>
        <label htmlFor={id} className="sr-only">
          {`Compare before and after: ${label}`}
        </label>
        <input
          ref={range}
          id={id}
          className={styles.range}
          type="range"
          min={0}
          max={100}
          step={1}
          defaultValue={50}
          onChange={(e) => show(Number(e.target.value))}
          aria-valuetext="50% before shown"
        />
      </div>
      {caption ? <figcaption className={styles.caption}>{label}</figcaption> : null}
    </figure>
  );
}
