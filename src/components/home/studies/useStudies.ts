'use client';

import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/useReducedMotion';
import { poses } from './poses';
import type { Studio, Study } from './studio';
import { continued, modelTime, pacing, pixelWidth, stillSeen, type Arrival, type Timing } from './timing';
import type { FromWorker, Job, ToWorker } from './worker';

type Scene = Study | 'techniques-combat';
/** What turns the model: the opening flight, before any clock runs, or the scene's clock. */
type Source = { flight: number; duration: number } | { clock: Animation; duration: number };
type Engine = {
  prime(name: Study): void;
  attach(host: HTMLElement): void;
  play(section: HTMLElement, host: HTMLElement, name: Study, next: Scene, source: Source): () => void;
  depart(host: HTMLElement | null): void;
  close(): void;
  signal: AbortSignal;
};

// The outgoing project fades within this time. Its last frame stays until then.
const EXIT = 300;
// Load the following project's model once the current one is turning.
const NEXT = 1180;
// At most this much of the first scene's clock runs during the opening.
const LEAD = 700;
// How long the worker script may take to start.
const START = 3000;

function timingOf(source: Source): Timing {
  const { duration } = source;
  if ('flight' in source) return { origin: performance.timeOrigin + source.flight, duration };
  const { clock } = source;
  const current = Number(clock.currentTime ?? 0);
  if (clock.playState !== 'running') return { frozen: current / duration, duration };
  const begin = clock.startTime === null ? performance.now() - current : Number(clock.startTime);
  return { origin: performance.timeOrigin + begin, duration };
}

function progressOf(source: Source, now: number) {
  if ('flight' in source) return (now - source.flight) / source.duration;
  return Number(source.clock.effect?.getComputedTiming().progress ?? 0);
}

// A still that had not loaded when the model took over would otherwise cut in.
function softenIfUnseen(host: HTMLElement, canvas: HTMLCanvasElement) {
  const still = host.parentElement?.querySelector('img');
  if (!still?.naturalWidth) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
}

let workerFailed = false;
function workerSupported() {
  return !workerFailed && typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' &&
    'transferControlToOffscreen' in HTMLCanvasElement.prototype &&
    typeof ImageBitmapRenderingContext !== 'undefined';
}

/** Renders in a worker into canvases whose control was handed over. */
function workerEngine(onFail: () => void): Engine {
  const abort = new AbortController();
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module', name: 'project-studies' });
  const send = (message: ToWorker, transfer: Transferable[] = []) => {
    if (!abort.signal.aborted) worker.postMessage(message, transfer);
  };
  let ids = 0;
  let opened = false;
  let current: { canvas: HTMLCanvasElement; id: number } | undefined;
  const close = () => {
    if (abort.signal.aborted) return;
    window.clearTimeout(late);
    send({ type: 'close' });
    abort.abort();
    current?.canvas.remove();
    current = undefined;
  };
  const failed = () => {
    if (abort.signal.aborted) return;
    close();
    worker.terminate();
    onFail();
  };
  // A worker script loads at the lowest priority. On a slow connection the
  // device recordings can hold it back for good; draw on this thread instead.
  const late = window.setTimeout(failed, START);
  worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
    if (data.type === 'alive') return window.clearTimeout(late);
    if (data.type === 'fail') return failed();
    if (current?.id === data.id && current.canvas.hasAttribute('data-pending')) {
      const { canvas } = current;
      if (canvas.parentElement) softenIfUnseen(canvas.parentElement, canvas);
      delete canvas.dataset.pending;
    }
  };
  worker.onerror = failed;
  const open = (first: Study) => {
    if (opened) return;
    opened = true;
    send({ type: 'open', first });
  };
  return {
    signal: abort.signal,
    close,
    prime(name) {
      open(name);
      send({ type: 'prepare', name });
    },
    depart(host) {
      if (!current || current.canvas.parentElement === host) return;
      const { canvas, id } = current;
      const drop = () => {
        canvas.remove();
        send({ type: 'drop', id });
      };
      if (canvas.closest('[data-leaving]')) window.setTimeout(drop, EXIT);
      else drop();
      current = undefined;
    },
    // Place the layer's canvas in the same commit as the project it belongs
    // to. Inserted later, during a page transition, it held back the other
    // pictures of the incoming page until the transition ended.
    attach(host) {
      if (current && current.canvas.parentElement === host) return;
      const canvas = document.createElement('canvas');
      canvas.dataset.pending = '';
      const offscreen = canvas.transferControlToOffscreen();
      current = { canvas, id: ++ids };
      send({ type: 'host', id: current.id, canvas: offscreen, width: 0, dpr: window.devicePixelRatio || 1 }, [offscreen]);
      host.replaceChildren(canvas);
    },
    play(section, host, name, next, source) {
      open(name);
      this.attach(host);
      const { id } = current!;
      let cancelled = false;
      send({ type: 'size', id, width: host.clientWidth });
      const resize = new ResizeObserver(([entry]) => send({ type: 'size', id, width: entry.contentRect.width }));
      resize.observe(host);
      const job: Job = {
        id, name, reverse: section.hasAttribute('data-reverse'), timing: timingOf(source),
        initial: section.hasAttribute('data-initial'), flight: 'flight' in source,
      };
      send({ type: 'play', job });
      // A clock that has only just been told to run takes its start time on the next frame.
      if ('clock' in source && source.clock.pending) {
        void source.clock.ready.then(() => {
          if (!cancelled) send({ type: 'timing', id, timing: timingOf(source) });
        }, () => {});
      }
      const timer = window.setTimeout(() => {
        if (next !== 'techniques-combat') send({ type: 'prepare', name: next });
      }, NEXT);
      return () => {
        cancelled = true;
        resize.disconnect();
        window.clearTimeout(timer);
        send({ type: 'stop', id });
      };
    },
  };
}

/** The same drawing on the page's own thread, for browsers without worker canvases. */
function mainEngine(): Engine {
  const pace = pacing();
  const abort = new AbortController();
  const { signal } = abort;
  let current: HTMLCanvasElement | undefined;
  let arrival: Arrival | null | undefined;
  let last: number | undefined;
  let lastAt: number | undefined;
  let studio: Promise<Studio> | undefined;
  const close = () => {
    current?.remove();
    abort.abort();
  };
  const ready = (first: Study) => studio ??= import('./studio').then(async ({ openStudio }) => {
    const view = await openStudio(null, signal, first);
    view.canvas.addEventListener('webglcontextlost', close, { once: true });
    view.canvas.addEventListener('contextlost', close, { once: true });
    // A cached program draws once, unseen, before the object is on screen.
    if (view.warm) {
      const model = await view.prepare(first);
      view.draw(model, 0, false);
      if ('transferToImageBitmap' in view.canvas) view.canvas.transferToImageBitmap().close();
    }
    return view;
  });
  return {
    signal,
    close,
    prime(name) {
      void ready(name).then(view => view.prepare(name)).catch(() => {});
    },
    // This canvas only enters the page with its first frame.
    attach() {},
    depart(host) {
      if (!current || current.parentElement === host) return;
      const outgoing = current;
      if (outgoing.closest('[data-leaving]')) window.setTimeout(() => outgoing.remove(), EXIT);
      else outgoing.remove();
      current = undefined;
      arrival = undefined;
      last = lastAt = undefined;
    },
    play(section, host, name, next, source) {
      let frame = 0, cancelled = false;
      let widthPx = host.clientWidth;
      const resize = new ResizeObserver(([entry]) => { widthPx = entry.contentRect.width; });
      resize.observe(host);
      const reverse = section.hasAttribute('data-reverse');
      const initial = section.hasAttribute('data-initial');
      const start = async () => {
        const view = await ready(name);
        if (signal.aborted || cancelled) return;
        const model = await view.prepare(name);
        if (signal.aborted || cancelled) return;
        // After a first compile the driver's first draw can hold up the
        // page's animations. Leave the opening to its still.
        if (!view.warm && 'flight' in source) return;
        let retimed = last !== undefined;
        const canvas = view.canvas;
        const output = current ?? document.createElement('canvas');
        const bitmap = canvas instanceof HTMLCanvasElement ? null : output.getContext('bitmaprenderer');
        const pixels = bitmap ? null : output.getContext('2d');
        if (!bitmap && !pixels) return;
        const scale = pace.begin(window.devicePixelRatio || 1);
        const render = (now: number) => {
          if (signal.aborted || cancelled) return;
          const p = progressOf(source, now);
          // If a visitor skips ahead on a slow connection, the composed
          // still may already be visible. Continue from that exact pose.
          if (!current) arrival = stillSeen(p, initial, 'flight' in source) ? { start: Math.max(0, p), pose: poses[name] } : null;
          // A new clock continues from the pose on screen, at the same pace.
          else if (retimed && last !== undefined) {
            arrival = { start: Math.max(0, p), pose: continued(last, lastAt, now, { origin: 0, duration: source.duration }) };
          }
          retimed = false;
          pace.frame(now);
          const width = pixelWidth(widthPx, scale);
          if (canvas.width !== width || canvas.height !== width * 4 / 5) {
            canvas.width = width;
            canvas.height = width * 4 / 5;
          }
          if (output.width !== width || output.height !== canvas.height) {
            output.width = width;
            output.height = canvas.height;
          }
          last = modelTime(p, arrival ?? undefined);
          lastAt = now;
          view.draw(model, last, reverse);
          if (bitmap && 'transferToImageBitmap' in canvas) {
            bitmap.transferFromImageBitmap(canvas.transferToImageBitmap());
          } else if (pixels) {
            pixels.globalCompositeOperation = 'copy';
            pixels.drawImage(canvas, 0, 0);
          }
          if (!current) {
            softenIfUnseen(host, output);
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
          void ready(next).then(view => view.prepare(next)).catch(() => {});
        }
      }, NEXT);
      return () => {
        cancelled = true;
        resize.disconnect();
        window.clearTimeout(timer);
        cancelAnimationFrame(frame);
      };
    },
  };
}

/** The scene's clock once it runs. During the opening, the first object's
 * flight, so the model is already turning as it arrives. The clock then
 * continues from the same moment. */
function sourceFor(section: HTMLElement, host: HTMLElement, playing: boolean, flight: { current: number | null }): Source | Promise<Source | null> | null {
  const clock = section.querySelector('[data-clock]')?.getAnimations()[0];
  const duration = Number(clock?.effect?.getComputedTiming().duration) || 5800;
  if (playing) {
    if (!clock) return null;
    const begun = flight.current;
    flight.current = null;
    // Only a model that turned during the flight carries its time into the
    // clock. A still that waited continues from its own pose at the usual pace.
    const turned = !!host.querySelector('canvas:not([data-pending])');
    if (begun !== null && turned && section.hasAttribute('data-initial')) {
      // The phone's longer flight would cut into the first summary's reading
      // time. Its model then eases into the shorter clock instead.
      const lead = Math.min(LEAD, performance.now() - begun);
      if (lead > 0 && Number(clock.currentTime ?? 0) < lead) clock.currentTime = lead;
    }
    return { clock, duration };
  }
  if (!document.documentElement.hasAttribute('data-opening') || !section.hasAttribute('data-initial')) return null;
  const entrance = host.closest('[data-active]')?.getAnimations()[0];
  if (!entrance) return null;
  const resolve = () => {
    const begin = Number(entrance.startTime) + Number(entrance.effect?.getTiming().delay ?? 0);
    flight.current = begin;
    return { flight: begin, duration };
  };
  // The page can hydrate before its first frame, when the opening has not
  // been given a start time yet.
  if (entrance.startTime === null) {
    return entrance.ready.then(() => document.documentElement.hasAttribute('data-opening') ? resolve() : null, () => null);
  }
  return resolve();
}

// The engine outlives the page for a while, so a return to the home page,
// by Back or by a link, finds its models prepared and turning at once.
let shared: Engine | null = null;
let idle = 0;
const KEEP = 30_000;

export function useStudies(root: RefObject<HTMLElement | null>, name: Scene, next: Scene, playing: boolean, motion: boolean) {
  const engine = useRef<Engine | null>(null);
  const flight = useRef<number | null>(null);
  const replay = useRef<(() => void) | null>(null);
  const ensure = () => {
    window.clearTimeout(idle);
    if (!engine.current || engine.current.signal.aborted) {
      if (!shared || shared.signal.aborted) {
        const created: Engine = workerSupported()
          ? workerEngine(() => {
            workerFailed = true;
            if (shared === created) shared = null;
            engine.current = null;
            replay.current?.();
          })
          : mainEngine();
        shared = created;
      }
      engine.current = shared;
    }
    return engine.current;
  };

  useLayoutEffect(() => () => {
    const parked = engine.current;
    engine.current = null;
    if (!parked) return;
    parked.depart(null);
    window.clearTimeout(idle);
    idle = window.setTimeout(() => {
      parked.close();
      if (shared === parked) shared = null;
    }, KEEP);
  }, []);

  // Prepare the first model while the page opens, instead of after it.
  useEffect(() => {
    if (!motion || prefersReducedMotion() || name === 'techniques-combat') return;
    ensure().prime(name);
  }, [motion, name]);

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;
    const host = section.querySelector<HTMLElement>('[data-active] [data-stage]');
    engine.current?.depart(host);
    if (!host || name === 'techniques-combat' || !motion || prefersReducedMotion()) return;
    if (playing || document.documentElement.hasAttribute('data-opening')) ensure().attach(host);
    let stop: (() => void) | undefined;
    let cancelled = false;
    const begin = (source: Source | null) => {
      if (cancelled || !source) return;
      stop = ensure().play(section, host, name, next, source);
      replay.current = () => {
        stop?.();
        stop = ensure().play(section, host, name, next, source);
      };
    };
    // Read the clock and the layer's size on the next frame, where the
    // browser computes them anyway, instead of forcing a pass inside a tap.
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      const source = sourceFor(section, host, playing, flight);
      if (source instanceof Promise) void source.then(begin);
      else begin(source);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      replay.current = null;
      stop?.();
    };
  }, [root, name, next, playing, motion]);
}
