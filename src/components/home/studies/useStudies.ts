'use client';

import { type RefObject, useLayoutEffect, useRef } from 'react';
import { sampling } from '@/components/work/objects/sampling';
import { poses } from './poses';
import type { Studio, Study } from './studio';

type Scene = Study | 'techniques-combat';

function session() {
  const samples = sampling();
  const abort = new AbortController();
  const { signal } = abort;
  let current: HTMLCanvasElement | undefined;
  let arrival: { start: number; pose: number } | undefined;
  let studio: Promise<Studio> | undefined;
  const close = () => {
    current?.remove();
    abort.abort();
  };
  const ready = (first: Study) => studio ??= import('./studio').then(async ({ openStudio }) => {
    const view = await openStudio(null, signal, first);
    view.canvas.addEventListener('webglcontextlost', close, { once: true });
    return view;
  });

  // Each project keeps its last rendered frame during the exit.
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
    let widthPx = host?.clientWidth ?? 0;
    const resize = new ResizeObserver(([entry]) => { widthPx = entry.contentRect.width; });
    if (host) resize.observe(host);
    const clock = section.querySelector('[data-clock]')?.getAnimations()[0];
    const reverse = section.hasAttribute('data-reverse');
    const start = async () => {
      if (!host || name === 'techniques-combat') return;
      // The poster matches the first pose. Let the compositor do the
      // entrance before creating a GPU context and compiling shaders.
      if (section.hasAttribute('data-initial')) {
        const entrance = host.closest('[data-active]')?.getAnimations()[0];
        if (entrance) await entrance.finished.catch(() => {});
        if (signal.aborted || cancelled) return;
      }
      const view = await ready(name);
      if (signal.aborted || cancelled) return;
      const model = await view.prepare(name);
      if (signal.aborted || cancelled) return;

      const canvas = view.canvas;
      const output = current ?? document.createElement('canvas');
      const bitmap = canvas instanceof HTMLCanvasElement ? null : output.getContext('bitmaprenderer');
      const pixels = bitmap ? null : output.getContext('2d');
      if (!bitmap && !pixels) return;
      const density = samples.begin();
      const render = (now: number) => {
        if (signal.aborted || cancelled) return;
        const elapsed = Number(clock?.effect?.getComputedTiming().progress ?? 0);
        // If a visitor skips ahead on a slow connection, the composed
        // still may already be visible. Continue from that exact pose
        // instead of snapping back to the beginning of the animation.
        if (!current && (section.hasAttribute('data-initial') || elapsed > .081)) {
          arrival = { start: elapsed, pose: poses[name] };
        }
        let time = elapsed;
        if (arrival) {
          const { start, pose } = arrival;
          if (pose > start) {
            time = pose + (1 - pose) * ((elapsed - start) / (1 - start));
          } else {
            const blend = Math.max(0, 1 - (elapsed - start) / .33);
            time += (pose - start) * blend * blend;
          }
        }
        samples.frame(now);
        const width = Math.max(5, Math.min(1550, Math.round(widthPx * density / 5) * 5));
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
          const cover = host.parentElement?.querySelector('img');
          host.replaceChildren(output);
          if (section.hasAttribute('data-initial') && !cover?.naturalWidth) {
            output.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
          }
          current = output;
        }
        frame = requestAnimationFrame(render);
      };
      frame = requestAnimationFrame(render);
    };
    void start().catch(() => { /* The matched render stays visible. */ });
    const timer = window.setTimeout(() => {
      if (next !== 'techniques-combat' && !signal.aborted) {
        void ready(next).then(view => view.prepare(next)).catch(() => {});
      }
    }, 1180);
    return () => {
      cancelled = true;
      resize.disconnect();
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
