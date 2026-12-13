'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import s from './Home.module.css';

type Draw = (progress: number) => void;

export function Atlas({ play, active, children }: { play: boolean; active: boolean; children: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const surface = useRef<Promise<Draw> | null>(null);
  const lifetime = useRef<AbortController | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    lifetime.current = new AbortController();
    const lost = () => { delete canvas.dataset.ready; };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      lifetime.current?.abort();
      canvas.removeEventListener('webglcontextlost', lost);
      surface.current = null;
    };
  }, []);

  useEffect(() => {
    if (!play || !active) return;
    const canvas = ref.current!;
    const { signal } = lifetime.current!;
    let frame = 0;
    let cancelled = false;
    surface.current ??= import('./pageTurn').then(({ createAtlas }) => createAtlas(canvas, signal));
    void surface.current.then(draw => {
      if (cancelled || signal.aborted) return;
      // Scrub from the same timeline as the credit and the book's position.
      // A paused menu, switch or hidden tab needs no separate time correction.
      const clock = canvas.closest('section')?.querySelector('[data-clock]')?.getAnimations()[0];
      if (!clock) return;
      const tick = () => {
        draw(Number(clock.effect?.getComputedTiming().progress ?? 0));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }).catch(() => {
      // The initial spread is server-rendered and remains in place without WebGL.
      delete canvas.dataset.ready;
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [active, play]);

  return (
    <div className={s.atlas} data-atlas="">
      <div className={s.volume}>
        <div className={s.cover} />
        <div className={s.ribbon} />
        <div className={s.leaves} />
        <div className={s.spread}>
          {children}
          <canvas ref={ref} />
        </div>
      </div>
    </div>
  );
}
