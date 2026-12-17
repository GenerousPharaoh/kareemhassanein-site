// Draws the project studies away from the page's main thread, so hydration
// and scene changes cannot hold up a turning model. Each project layer owns
// a canvas whose control was transferred here; one WebGL context renders
// and hands each finished frame to the visible layer.
import { openStudio, type Studio, type Study } from './studio';
import { poses } from './poses';
import { continued, modelTime, pacing, pixelWidth, progressAt, stillSeen, type Arrival, type Timing } from './timing';

export type Job = { id: number; name: Study; reverse: boolean; timing: Timing; initial: boolean; flight: boolean };
export type ToWorker =
  | { type: 'open'; first: Study }
  | { type: 'prepare'; name: Study }
  | { type: 'host'; id: number; canvas: OffscreenCanvas; width: number; dpr: number }
  | { type: 'size'; id: number; width: number }
  | { type: 'play'; job: Job }
  | { type: 'timing'; id: number; timing: Timing }
  | { type: 'stop'; id: number }
  | { type: 'drop'; id: number }
  | { type: 'close' };
export type FromWorker = { type: 'alive' } | { type: 'live'; id: number } | { type: 'fail' };

type Host = {
  canvas: OffscreenCanvas; bitmap: ImageBitmapRenderingContext; width: number; dpr: number;
  live: boolean; arrival?: Arrival | null; last?: number; lastAt?: number;
};

// The project compiles against the window library, so describe the few
// worker globals used here.
type Scope = {
  postMessage(message: FromWorker): void;
  onmessage: ((event: MessageEvent<ToWorker>) => void) | null;
  requestAnimationFrame?: (callback: FrameRequestCallback) => number;
  cancelAnimationFrame?: (handle: number) => void;
  close(): void;
};
const scope = self as unknown as Scope;
const abort = new AbortController();
const hosts = new Map<number, Host>();
const pace = pacing();
// A job that is drawing keeps a short grace after a stop, so a pause and an
// immediate resume, or the clock taking over from the opening, never drop a frame.
type Running = Job & { looping?: boolean; grace?: number; retimed?: boolean };
let studio: Promise<Studio> | undefined;
let job: Running | undefined;
let frame = 0;
let scale = 1.8;
let failed = false;

function fail() {
  if (failed) return;
  failed = true;
  job = undefined;
  scope.postMessage({ type: 'fail' } satisfies FromWorker);
}

function ready(first: Study) {
  return studio ??= (async () => {
    // Frames are presented on the display's beat. Without that clock the
    // page keeps rendering in its own thread instead.
    if (typeof scope.requestAnimationFrame !== 'function') throw new Error('No frame clock');
    if (!new OffscreenCanvas(1, 1).getContext('bitmaprenderer')) throw new Error('No bitmap renderer');
    const view = await openStudio(null, abort.signal, first);
    const canvas = view.canvas as OffscreenCanvas;
    canvas.addEventListener('contextlost', fail, { once: true });
    // A cached program draws once, unseen, so the driver finishes any work
    // it defers to the first frame before the object is on screen.
    if (view.warm) {
      const model = await view.prepare(first);
      view.draw(model, 0, false);
      canvas.transferToImageBitmap().close();
    }
    return view;
  })();
}

async function run(current: Running) {
  const view = await ready(current.name);
  const model = await view.prepare(current.name);
  const host = hosts.get(current.id);
  if (job !== current || !host || abort.signal.aborted) return;
  // After a first compile, the driver's work on the first draw can hold up
  // every animation on the page. Leave the opening to its still and start
  // once the scene's clock runs.
  if (!view.warm && current.flight) return;
  scale = pace.begin(host.dpr);
  current.retimed = host.last !== undefined;
  const canvas = view.canvas as OffscreenCanvas;
  const draw = (now: number) => {
    if (job !== current || abort.signal.aborted) {
      current.looping = false;
      return;
    }
    const at = performance.timeOrigin + now;
    const p = progressAt(current.timing, at);
    if (host.arrival === undefined) {
      host.arrival = stillSeen(p, current.initial, current.flight)
        ? { start: Math.max(0, p), pose: poses[current.name] } : null;
    } else if (current.retimed && host.last !== undefined) {
      // A new clock continues from the pose on screen, at the same pace.
      host.arrival = { start: Math.max(0, p), pose: continued(host.last, host.lastAt, at, current.timing) };
    }
    current.retimed = false;
    pace.frame(now);
    const width = pixelWidth(host.width, scale), height = width * 4 / 5;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (host.canvas.width !== width || host.canvas.height !== height) {
      host.canvas.width = width;
      host.canvas.height = height;
    }
    const u = modelTime(p, host.arrival ?? undefined);
    host.last = u;
    host.lastAt = at;
    view.draw(model, u, current.reverse);
    host.bitmap.transferFromImageBitmap(canvas.transferToImageBitmap());
    if (!host.live) {
      host.live = true;
      scope.postMessage({ type: 'live', id: current.id } satisfies FromWorker);
    }
    if (current.grace !== undefined && --current.grace <= 0) job = undefined;
    if (job === current && current.timing.frozen === undefined) frame = scope.requestAnimationFrame!(draw);
    else current.looping = false;
  };
  scope.cancelAnimationFrame?.(frame);
  current.looping = true;
  frame = scope.requestAnimationFrame!(draw);
}

scope.onmessage = ({ data }) => {
  if (failed) return;
  switch (data.type) {
    case 'open':
      void ready(data.first).catch(fail);
      break;
    case 'prepare':
      void studio?.then(view => view.prepare(data.name)).catch(() => {});
      break;
    case 'host': {
      const bitmap = data.canvas.getContext('bitmaprenderer');
      if (!bitmap) return fail();
      hosts.set(data.id, { canvas: data.canvas, bitmap, width: data.width, dpr: data.dpr, live: false });
      break;
    }
    case 'size': {
      const host = hosts.get(data.id);
      if (host) host.width = data.width;
      break;
    }
    case 'play': {
      if (job?.looping && job.id === data.job.id && job.name === data.job.name) {
        Object.assign(job, data.job, { grace: undefined, retimed: true });
        break;
      }
      job = data.job;
      void run(data.job).catch(fail);
      break;
    }
    case 'timing':
      if (job?.id === data.id) Object.assign(job, { timing: data.timing, retimed: true });
      break;
    case 'stop':
      if (job?.id !== data.id) break;
      if (job.looping) job.grace = 2;
      else job = undefined;
      break;
    case 'drop':
      hosts.delete(data.id);
      break;
    case 'close':
      abort.abort();
      job = undefined;
      hosts.clear();
      scope.close();
      break;
  }
};

// The page falls back to its own thread if this script is slow to arrive.
scope.postMessage({ type: 'alive' });
