'use client';

import { type RefObject, useLayoutEffect, useRef } from 'react';
import type { Studio, Study } from './studio';

type Scene = Study | 'techniques-combat';

// Same phases as the exported fallback images in scripts/objects/hero/posters.mjs.
const poses: Record<Study, number> = {
  kinetikare: .058, folio: .84, endorphins: .19, 'travel-journal': .88,
};

function session() {
  const abort = new AbortController();
  const { signal } = abort;
  let current: HTMLCanvasElement | undefined;
  let arrival: { start: number; pose: number } | undefined;
  let studio: Promise<Studio> | undefined;
  const close = () => {
    current?.remove();
    abort.abort();
  };
  const ready = () => studio ??= import('./studio').then(async ({ openStudio }) => {
    const view = await openStudio(null, signal);
    view.canvas.addEventListener('webglcontextlost', close, { once: true });
    return view;
  });

  // Each project can keep its last rendered frame during the crossfade.
  // Discard it once the outgoing layer is hidden. Never move a WebGL
  // context between layers, or rely on a hidden layer to keep painting.
  function depart(host: HTMLElement | null) {
    if (!current || current.parentElement === host) return;
    const last = current;
    if (last.closest('[data-leaving]')) window.setTimeout(() => last.remove(), 370);
    else last.remove();
    current = undefined;
    arrival = undefined;
  }

  function play(section: HTMLElement, host: HTMLElement | null, name: Scene, next: Scene) {
    let frame = 0, cancelled = false;
    const clock = section.querySelector('[data-clock]')?.getAnimations()[0];
    const reverse = section.hasAttribute('data-reverse');
    const start = async () => {
      if (!host || name === 'techniques-combat') return;
      const view = await ready();
      const model = await view.prepare(name);
      if (signal.aborted || cancelled) return;

      const canvas = view.canvas;
      const output = current ?? document.createElement('canvas');
      const bitmap = canvas instanceof HTMLCanvasElement ? null : output.getContext('bitmaprenderer');
      const pixels = bitmap ? null : output.getContext('2d');
      if (!bitmap && !pixels) return;
      let last = 0, slow = 0;
      let density = Math.min(2.5, Math.max(1.3, window.devicePixelRatio));
      const render = (now: number) => {
        if (signal.aborted || cancelled) return;
        const elapsed = Number(clock?.effect?.getComputedTiming().progress ?? 0);
        // If a visitor skips ahead on a slow connection, the composed
        // still may already be visible. Continue from that exact pose
        // instead of snapping back to the beginning of the animation.
        if (!current && (section.hasAttribute('data-initial') || elapsed > .081)) {
          if (name === 'endorphins' && elapsed >= .32 && elapsed < .54) {
            // During the dissolve the posters already follow the clock.
            arrival = undefined;
          } else {
            const room = name === 'endorphins' && elapsed >= .54;
            arrival = { start: elapsed, pose: room ? .76 : poses[name] };
          }
        }
        let time = elapsed;
        if (arrival) {
          const { start, pose } = arrival;
          if (name === 'endorphins' && start < .32) {
            // Catch up before the tablet switches to the room page.
            const blend = Math.max(0, (.39 - elapsed) / (.39 - start));
            time += (pose - start) * blend;
          } else if (pose > start) {
            time = pose + (1 - pose) * ((elapsed - start) / (1 - start));
          } else {
            const blend = Math.max(0, 1 - (elapsed - start) / .33);
            time += (pose - start) * blend * blend;
          }
        }
        // Keep the antialiased silhouette at device resolution. Bound the
        // pixel budget on large displays and sustained slow frames.
        if (last && now - last > 27 && now - last < 140) {
          if (++slow > 7) { density = Math.max(1.12, density * .86); slow = 0; }
        } else if (now - last < 21) slow = 0;
        last = now;
        const width = Math.max(5, Math.min(1550, Math.round(host.clientWidth * density / 5) * 5));
        if (canvas.width !== width || canvas.height !== width * 4 / 5) {
          canvas.width = width;
          canvas.height = width * 4 / 5;
        }
        if (output.width !== width || output.height !== canvas.height) {
          output.width = width;
          output.height = canvas.height;
        }
        view.draw(model, time, reverse);
        if (bitmap && 'transferToImageBitmap' in canvas) {
          bitmap.transferFromImageBitmap(canvas.transferToImageBitmap());
        } else if (pixels) {
          pixels.globalCompositeOperation = 'copy';
          pixels.drawImage(canvas, 0, 0);
        }
        if (!current) {
          host.replaceChildren(output);
          current = output;
        }
        frame = requestAnimationFrame(render);
      };
      frame = requestAnimationFrame(render);
    };
    void start().catch(() => { /* The matched render stays visible. */ });
    const timer = window.setTimeout(() => {
      if (next !== 'techniques-combat' && !signal.aborted) {
        void ready().then(view => view.prepare(next)).catch(() => {});
      }
    }, 1180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }
  return { play, depart, close, signal };
}

export function useStudies(root: RefObject<HTMLElement | null>, name: Scene, next: Scene, playing: boolean) {
  const engine = useRef<ReturnType<typeof session> | null>(null);
  useLayoutEffect(() => () => {
    engine.current?.close();
    engine.current = null;
  }, []);
  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;
    const host = section.querySelector<HTMLElement>('[data-active] [data-stage]');
    engine.current?.depart(host);
    if (!playing) return;
    if (!engine.current || engine.current.signal.aborted) engine.current = session();
    return engine.current.play(section, host, name, next);
  }, [root, name, next, playing]);
}
