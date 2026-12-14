import { indexStudy, poses } from '@/components/home/studies/poses';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { landingFrame, type Frame } from './landing';
import { registerObject, returningObject } from './bridge';
import { detailScale, viewport, type Viewport } from './viewport';
import { angle } from './stamp.json';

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
function studyView(source: HTMLImageElement, name: NonNullable<ReturnType<typeof indexStudy>>) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const controller = new AbortController();
  const { signal } = controller;
  let rotate: ((t: number) => void) | undefined;
  void import('@/components/home/studies/studio').then(async ({ openStudio }) => {
    signal.throwIfAborted();
    const studio = await openStudio(null, signal);
    const model = await studio.prepare(name);
    signal.throwIfAborted();
    studio.canvas.width = canvas.width;
    studio.canvas.height = canvas.height;
    const end = name === 'folio' ? .37 : 1;
    let start: number | undefined;
    rotate = (t) => {
      start ??= t;
      // A delayed arrival or Back must still finish on the displayed pose.
      const turn = t < start ? t * ease(unit((start - t) * 5)) : t - start;
      studio.draw(model, poses[name] + (end - poses[name]) * turn, false);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(studio.canvas, 0, 0);
    };
  }).catch(() => controller.abort());

  return {
    canvas,
    resize(width: number, height: number) {
      const ratio = Math.min(devicePixelRatio, 1440 / width);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    },
    draw(_index: number, t: number) { rotate?.(t); },
    release() { controller.abort(); },
  };
}

// The GPU only draws the chosen object. All the other links stay ordinary
// images, so the page reflows naturally and costs nothing to draw at rest.
function carry(viewport: Viewport, { index, image: source, slug }: { index: number; image: HTMLImageElement; slug: string }) {
  const study = indexStudy(slug);
  const hero = study && studyView(source, study);
  const view = hero ?? viewport;
  const { canvas } = view;
  const box = source.getBoundingClientRect();
  const matched = slug === 'endorphins' || slug === 'techniques-combat';
  const middle = document.documentElement.clientWidth / 2;
  const width = Math.min(innerWidth * (slug === 'endorphins' ? 1.94 : 1.19), innerHeight * 1.07, 1040);
  const height = width / 1.25;
  const plates = slug === 'kinetikare';
  const stamp = slug === 'travel-journal';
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
  view.resize(width, height);
  wrap.append(paper, canvas);
  document.body.append(wrap);
  const x = box.left + box.width / 2 - middle;
  const y = box.top + box.height / 2 - innerHeight / 2;
  function place(dx: number, dy: number, scale: number, turn = 0) {
    canvas.style.transform = `translate(-50%, -50%) translate3d(${dx}px,${dy}px,0) scale(${scale}) rotate(${turn}deg)`;
  }
  function lift(t: number) {
    const u = ease(t);
    place(x * (1 - u), y * (1 - u), u + (1 - u) * box.width / width);
    paper.style.opacity = String(ease(unit(t * 1.66)));
    view.draw(index, t);
    source.style.visibility = 'hidden';
  }
  // Keep the model opaque as it docks. Reveal the gallery in the same
  // coordinate system, so its own photo travels exactly under the mesh.
  async function match(target: Frame, signal: AbortSignal) {
    const { gallery } = target;
    if (!gallery) return;
    const rect = gallery.getBoundingClientRect();
    const cx = target.left + target.width / 2;
    const cy = target.top + target.height / 2;
    const dx = cx - middle, dy = cy - innerHeight / 2;
    const end = target.height / (height * detailScale);
    const origin = gallery.style.transformOrigin;
    const transform = gallery.style.transform;
    gallery.style.transformOrigin = `${cx - rect.left}px ${cy - rect.top}px`;
    try {
      await animate(570, (t) => {
        const move = 1 - (1 - t) ** 3 * (1 + 3 * t);
        const scale = end ** move;
        const reveal = ease(unit((t - .42) / .46));
        place(dx * move, dy * move, scale);
        if (t >= .4) {
          const x = dx * (move - 1), y = dy * (move - 1);
          gallery.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale / end})`;
        }
        if (target.cropBottom) {
          const trim = ease(unit((t - .26) / .51)) * target.cropBottom;
          const inset = .5 - detailScale * (.5 - trim);
          canvas.style.clipPath = `inset(0 0 ${100 * inset}%)`;
        }
        canvas.style.filter = drop(1 - reveal);
        paper.style.opacity = String(1 - reveal);
        canvas.style.opacity = String(1 - ease(unit((t - .70) / .3)));
      }, signal, 40);
    } finally {
      gallery.style.transformOrigin = origin;
      gallery.style.transform = transform;
    }
  }
  async function land(signal: AbortSignal, target: Frame | null) {
    if (signal.aborted) return;
    if (matched && target?.gallery) return match(target, signal);
    const end = !target ? .35 : plates ? target.width / width : target.height / (height * detailScale);
    if (plates) {
      const clip = document.querySelector<HTMLVideoElement>('[data-case-hero] video');
      if (clip && clip.readyState >= 2 && clip.currentTime > .2) clip.currentTime = 0;
    }
    const toX = target ? target.left + target.width * .5 - middle : 0;
    const toY = target ? target.top + target.height * .5 - innerHeight * .5 : 0;
    await animate(plates ? 600 : stamp ? 520 : 440, (t) => {
      const u = ease(t);
      if (t > .48) canvas.style.filter = 'none';
      if (plates) viewport.draw(index, 1, 0, 1 + t);
      place(toX * u, toY * u, 1 + (end - 1) * u, stamp ? u * angle : 0);
      paper.style.opacity = String(1 - ease(unit(t * 1.6)));
      canvas.style.opacity = String(1 - ease(unit(plates || stamp ? (t - .75) * 4 : (t - .42) / .58)));
    }, signal);
  }
  function snapshot(frame = document.createElement('canvas')) {
    frame.width = Math.min(canvas.width, 1060);
    frame.height = Math.round(frame.width / 1.25);
    const ctx = frame.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(canvas, 0, 0, frame.width, frame.height);
    frame.style.width = width + 'px';
    frame.style.maxWidth = slug === 'endorphins' ? 'min(194vw,107vh)' : 'min(119vw,107vh)';
    frame.style.filter = shadow;
    return frame;
  }
  return { lift, land, snapshot, matched, remove() { hero?.release(); source.style.visibility = ''; wrap.remove(); } };
}

export async function mount(stage: HTMLElement, signal: AbortSignal) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const view = await viewport(canvas, signal);
  if (signal.aborted || prefersReducedMotion()) { view.release(); return; }
  let flying = false;
  let disposed = false;
  let unregister = () => {};
  const release = () => {
    disposed = true;
    delete stage.dataset.ready;
    unregister();
    if (!flying) view.release();
    signal.removeEventListener('abort', release);
    canvas.removeEventListener('webglcontextlost', release);
  };
  signal.addEventListener('abort', release, { once: true });
  canvas.addEventListener('webglcontextlost', release, { once: true });
  const find = (slug: string) => {
    const index = view.pieces.findIndex(p => p.name === slug);
    if (index < 0 && !indexStudy(slug)) return null;
    const image = stage.querySelector<HTMLImageElement>(`[data-object="${slug}"] img`);
    return image?.offsetWidth && image.naturalWidth ? { image, index, slug } : null;
  };
  const back = returningObject();
  const home = back && find(back.slug);
  if (home) {
    const rect = home.image.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) {
      const surface = carry(view, home);
      try {
        await animate(470, t => surface.lift(1 - t), signal, surface.matched ? 40 : Infinity);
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
    const off = subscribeMotionPreference(() => {});
    const surface = carry(view, part);
    try {
      if (surface.matched) {
        // Fetch and position the case behind the opaque paper while the
        // object finishes turning. The same final frame serves browser Back.
        const frame = document.createElement('canvas');
        let destination: Promise<Frame | null> | undefined;
        await animate(590, t => {
          surface.lift(t);
          if (t >= .62 && !destination) {
            destination = commit(frame).then(ok =>
              ok && !navigation.aborted && !prefersReducedMotion() ? landingFrame(slug) : null,
            );
          }
          if (t === 1) surface.snapshot(frame);
        }, navigation, 40);
        const target = await destination;
        if (target && !navigation.aborted && !prefersReducedMotion()) await surface.land(navigation, target);
        return;
      }
      await animate(465, surface.lift, navigation);
      if (navigation.aborted) return;
      const plates = slug === 'kinetikare';
      const [arrived] = await Promise.all([
        commit(surface.snapshot()),
        animate(plates ? 575 : 235, t => {
          if (!indexStudy(slug)) view.draw(part.index, 1, .29 * Math.sin(Math.PI * t), plates ? unit(t * 1.14) : 0);
        }, navigation),
      ]);
      if (arrived && !navigation.aborted && !prefersReducedMotion()) await surface.land(navigation, await landingFrame(slug));
    } finally {
      off();
      surface.remove();
      flying = false;
      if (disposed) view.release();
    }
  });
}
