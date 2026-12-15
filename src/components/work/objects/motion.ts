import type { Studio } from '@/components/home/studies/studio';
import { indexStudy, poses } from '@/components/home/studies/poses';
import { prefersReducedMotion } from '@/lib/useReducedMotion';
import { landingFrame, type Frame } from './landing';
import { registerObject, returningObject } from './bridge';
import { viewport, type Viewport } from './viewport';

const coverDuration = 315;
const unit = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);

function animate(duration: number, draw: (t: number) => void, signal: AbortSignal, maxStep = Infinity) {
  return new Promise<void>((done) => {
    const start = performance.now();
    let previous = start, elapsed = 0;
    const tick = (now: number) => {
      if (signal.aborted) { done(); return; }
      // A route commit or first shader compile can cost several frames.
      // Preserve the turn through a stall, with a bounded recovery time.
      elapsed += Math.min(maxStep, Math.max(0, now - previous));
      previous = Math.max(previous, now);
      const t = prefersReducedMotion() || document.hidden ? 1 : unit(Math.max(elapsed, now - start - 320) / duration);
      draw(t);
      if (t < 1) requestAnimationFrame(tick);
      else done();
    };
    tick(start);
  });
}

// Start the lift with the matching poster while the renderer is loading.
type Viewer = Studio | Viewport;
function studyView(source: HTMLImageElement, pending: Promise<Viewer>, name: NonNullable<ReturnType<typeof indexStudy>>) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  let active = true;
  let rotate: ((t: number, card: number) => void) | undefined;
  void pending.then(async studio => {
    if (!active || !('prepare' in studio)) return;
    const model = await studio.prepare(name);
    if (!active) return;
    studio.canvas.width = canvas.width;
    studio.canvas.height = canvas.height;
    const end = name === 'folio' ? .37 : .46;
    rotate = (t, card) => {
      const turn = ease(t);
      studio.draw(model, poses[name] + (end - poses[name]) * turn, false, card);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(studio.canvas, 0, 0);
    };
  }).catch(() => { /* The poster remains in the canvas. */ });

  return {
    canvas,
    resize(width: number, height: number) {
      const ratio = Math.min(devicePixelRatio, 1440 / width);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    },
    get ready() { return !!rotate; },
    draw(t: number, card = 0) { rotate?.(t, card); },
    release() { active = false; },
  };
}

// Keep the original render under the moving surface until a real WebGL
// frame is ready. A cold tap and a cached click both start on the same frame.
type Lens = { canvas: HTMLCanvasElement; prepare: (slug: string) => Promise<Viewer> };
function carry(lens: Lens, { image: source, slug }: { image: HTMLImageElement; slug: string }, back?: HTMLCanvasElement) {
  const study = indexStudy(slug);
  // Give the globe and folder more of the same transition for their
  // rotation. The route still starts as soon as the paper covers the page.
  const liftDuration = study ? 680 : 520;
  const minTurn = 250 / liftDuration;
  const still = back && !back.hasAttribute('data-turned');
  const hero = study && !still ? studyView(source, lens.prepare(slug), study) : undefined;
  const canvas = hero?.canvas ?? lens.canvas;
  let scene: Viewport | undefined;
  let index = -1;
  let first: number | undefined;
  const box = source.getBoundingClientRect();
  const middle = document.documentElement.clientWidth / 2;
  const width = Math.min(innerWidth * (slug === 'endorphins' ? 1.94 : 1.19), innerHeight * 1.07, 1040);
  const height = width / 1.25;
  const plates = slug === 'kinetikare';
  const wrap = document.createElement('div');
  wrap.dataset.objectCarry = slug;
  wrap.style.cssText = 'position:fixed;inset:0;z-index:80;pointer-events:none;overflow:hidden';
  wrap.setAttribute('aria-hidden', 'true');
  const paper = document.createElement('div');
  paper.style.cssText = 'position:absolute;inset:0;background:var(--studio);opacity:0';
  const drop = (a: number) => `drop-shadow(6px 16px 13px rgba(14,28,56,${a * .21}))`;
  const shadow = drop(1);
  canvas.style.cssText = 'position:absolute;left:50%;top:50%;max-width:none;filter:' + shadow;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  if (hero) hero.resize(width, height);
  else {
    canvas.style.background = 'url("' + source.currentSrc + '") center / contain no-repeat';
    if (!still) void lens.prepare(slug).then(view => {
      if (!wrap.isConnected || !('pieces' in view)) return;
      index = view.pieces.findIndex(piece => piece.name === slug);
      if (index === -1) return;
      view.resize(width, height);
      scene = view;
    }).catch(() => { /* The project still travels into its case. */ });
  }
  wrap.append(paper, canvas);
  // Keep the saved frame on top until the returning renderer can show
  // that exact angle. Slow connections can finish using just the stills.
  if (back) {
    back.style.cssText = canvas.style.cssText;
    back.style.background = '';
    wrap.append(back);
  }
  document.body.append(wrap);
  const x = box.left + box.width / 2 - middle;
  const y = box.top + box.height / 2 - innerHeight / 2;
  function place(dx: number, dy: number, scale: number, turn = 0) {
    canvas.style.transform = `translate(-50%, -50%) translate3d(${dx}px,${dy}px,0) scale(${scale}) rotate(${turn}deg)`;
    if (back) back.style.transform = canvas.style.transform;
  }
  function turn(t: number) {
    if (first === undefined) return;
    const angle = back ? t / first : unit((t - first) / Math.max(minTurn, 1 - first));
    if (hero) hero.draw(angle);
    else scene?.draw(index, angle);
  }
  function lift(t: number) {
    const u = ease(t);
    place(x * (1 - u), y * (1 - u), u + (1 - u) * box.width / width);
    paper.style.opacity = String(ease(unit(t * (back ? 1.66 : liftDuration / coverDuration))));
    if (first === undefined && (hero?.ready || scene) && (!back || t >= minTurn)) {
      first = t;
      canvas.style.background = '';
    }
    turn(t);
    if (back) {
      const fade = first === undefined ? ease(unit(t / minTurn)) : 0;
      back.style.opacity = String(fade);
      canvas.style.opacity = String(1 - fade);
    }
    source.style.visibility = 'hidden';
  }
  // Reveal the actual case device around the chosen detail. The screen and
  // the model move about one point, right through the last frame.
  async function land(signal: AbortSignal, target?: Frame) {
    if (signal.aborted || prefersReducedMotion()) return;
    if (!target) {
      // A missing image or an opening below a short landscape window.
      await animate(230, t => { wrap.style.opacity = String(1 - ease(t)); }, signal);
      return;
    }
    const { device, companion, rect, ground, w, h, modelHeight } = target;
    const cx = target.x - rect.left;
    const cy = target.y - rect.top;
    const dx = target.x - middle;
    const dy = target.y - innerHeight / 2;
    const end = h / (height * modelHeight);
    const folio = slug === 'folio';
    const style = device.style;
    const previous = [style.cssText, companion.style.cssText];
    const windowed = (t: number, from: number, to: number) => ease(unit((t - from) / (to - from)));
    const initial = [
      cy - h / 2, rect.width - cx - w / 2,
      rect.height - cy - h / 2, cx - w / 2,
    ];
    style.transformOrigin = `${cx}px ${cy}px`;
    try {
      await animate(plates ? 670 : 1160 - liftDuration, t => {
        const move = 1 - (1 - t) ** 3 * (1 + 3 * t);
        const scale = end ** move;
        const zoom = Math.min(4, scale / end);
        const reveal = windowed(t, .12, .68);
        const open = windowed(t, .28, .84);
        const handoff = windowed(t, plates ? .72 : folio ? .5 : .56, folio ? .67 : .9);
        const settle = windowed(t, .3, .92);
        const x = dx * move, y = dy * move;
        const turn = target.turn * move;
        if (plates && first !== undefined && handoff < 1) scene?.draw(index, 1, 0, 1 + unit(t / .83));
        if (hero && first !== undefined && folio && handoff < 1) hero.draw(1, windowed(t, 0, .53));
        place(x, y, scale, turn);
        // An enlarged screen is clipped to the object's edges until the
        // two coincide. Open it out to include its own frame and shadow.
        style.transform = `translate3d(${x - dx}px,${y - dy}px,0) scale(${zoom})`;
        const cuts = initial.map(edge => (edge * (1 - open) - 48 * open ** 4) + 'px');
        style.clipPath = `inset(${cuts.join(' ')} round ${(1 - open) * Math.min(w, h) * .12}px)`;
        style.opacity = String(windowed(t, .19, .55));
        companion.style.opacity = String(settle);
        companion.style.transform = `translate3d(0,${(1 - settle) * 26}px,0)`;
        paper.style.background = `color-mix(in srgb, var(--studio), ${ground} ${100 * windowed(t, 0, .52)}%)`;
        paper.style.opacity = String(1 - reveal);
        canvas.style.filter = drop(1 - open);
        canvas.style.opacity = String(1 - handoff);
      }, signal, 48);
    } finally {
      style.cssText = previous[0];
      companion.style.cssText = previous[1];
    }
  }
  // Let a late first tap finish its rotation while the route decodes.
  // Never wait for a download or squeeze the turn into the final frames.
  async function finish(frame: HTMLCanvasElement, signal: AbortSignal) {
    const extra = first === undefined ? 0 : first + minTurn - 1;
    if (extra > 0) await animate(liftDuration * extra, t => turn(1 + t * extra), signal, 44);
    if (signal.aborted) return;
    if (first !== undefined) frame.dataset.turned = '';
    const image = first !== undefined ? canvas : source;
    frame.width = Math.min(image === source ? source.naturalWidth : canvas.width, 1060);
    frame.height = Math.round(frame.width / 1.25);
    const ctx = frame.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(image, 0, 0, frame.width, frame.height);
    frame.style.width = width + 'px';
    frame.style.maxWidth = slug === 'endorphins' ? 'min(194vw,107vh)' : 'min(119vw,107vh)';
    frame.style.filter = shadow;
  }
  const unfold = (t: number) => {
    if (first !== undefined) scene?.draw(index, 1, .2 * Math.sin(Math.PI * t), t);
  };
  return { liftDuration, lift, land, finish, unfold, remove() { hero?.release(); source.style.visibility = ''; wrap.remove(); } };
}

export async function mount(stage: HTMLElement, signal: AbortSignal) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  if (signal.aborted || prefersReducedMotion()) return;
  // Browsing the case list needs no GPU context or texture atlas. In
  // particular Folio and Tax Relief Counsel use a different renderer.
  let selected: { slug: string; controller: AbortController; view: Promise<Viewer> } | undefined;
  const dispose = () => {
    selected?.controller.abort();
    selected = undefined;
  };
  function prepare(slug: string) {
    if (selected?.slug === slug) return selected.view;
    dispose();
    const controller = new AbortController();
    const { signal } = controller;
    const study = indexStudy(slug);
    const view = study
      ? import('@/components/home/studies/studio').then(({ openStudio }) => {
        signal.throwIfAborted();
        return openStudio(null, signal, study);
      })
      : viewport(canvas, signal, slug);
    selected = { slug, controller, view };
    void view.then(viewer => {
      if (!('pieces' in viewer)) return; // The studio listens for abort itself.
      if (signal.aborted) viewer.release();
      else signal.addEventListener('abort', viewer.release, { once: true });
    }).catch(() => {
      if (selected?.controller === controller) dispose();
    });
    return view;
  }
  const lens = { canvas, prepare };
  let flying = false;
  let hover = 0;
  const warm = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-object]') : null;
    const slug = link?.dataset.object;
    window.clearTimeout(hover);
    if (!slug || !link || flying || !stage.hasAttribute('data-ready')) return;
    if (event.type === 'pointerover') {
      if (document.documentElement.hasAttribute('data-scrolling')) return;
      hover = window.setTimeout(() => {
        if (!flying && link.matches(':hover') && !document.documentElement.hasAttribute('data-scrolling')) void prepare(slug);
      }, 90);
    } else void prepare(slug);
  };
  for (const event of ['pointerover', 'pointerdown', 'focusin']) {
    stage.addEventListener(event, warm, { signal, passive: true });
  }
  let disposed = false;
  let unregister = () => {};
  const release = () => {
    disposed = true;
    window.clearTimeout(hover);
    delete stage.dataset.ready;
    unregister();
    if (!flying) dispose();
    signal.removeEventListener('abort', release);
    canvas.removeEventListener('webglcontextlost', release);
  };
  signal.addEventListener('abort', release, { once: true });
  canvas.addEventListener('webglcontextlost', release, { once: true });
  const find = (slug: string) => {
    const image = stage.querySelector<HTMLImageElement>(`[data-object="${slug}"] img`);
    return image?.offsetWidth && image.naturalWidth ? { image, slug } : null;
  };
  const back = returningObject();
  const home = back && find(back.slug);
  if (home) {
    const rect = home.image.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) {
      const surface = carry(lens, home, back?.frame);
      try {
        await animate(470, t => surface.lift(1 - t), signal, 44);
      } finally {
        surface.remove();
      }
    }
    if (disposed) return;
  }
  stage.dataset.ready = '';
  unregister = registerObject(async (slug, commit, navigation) => {
    const part = find(slug);
    if (flying || !part || disposed) { await commit(); return; }
    flying = true;
    // This surface survives the route unmount until its last frame.
    const surface = carry(lens, part);
    const frame = document.createElement('canvas');
    frame.width = 0;
    let destination: Promise<Frame | undefined> | undefined;
    try {
      // Start the route as soon as the outgoing page is covered. Its images
      // decode behind the final turn. Back retains the same front-on pose.
      await animate(surface.liftDuration, t => {
        surface.lift(t);
        if (t * surface.liftDuration >= coverDuration && !destination) {
          destination = commit(frame).then(ok =>
            ok && !navigation.aborted && !prefersReducedMotion() ? landingFrame(slug) : undefined,
          );
        }
      }, navigation, 44);
      await surface.finish(frame, navigation);
      if (slug === 'kinetikare' && frame.hasAttribute('data-turned')) {
        await animate(315, surface.unfold, navigation, 44);
      }
      if (!navigation.aborted) await surface.land(navigation, await destination);
    } finally {
      surface.remove();
      flying = false;
      if (disposed) dispose();
    }
  });
}
