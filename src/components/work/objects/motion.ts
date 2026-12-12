import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { landingFrame } from './landing';
import { registerObject, returningObject } from './bridge';
import { detailScale, viewport, type Viewport } from './viewport';
import { angle } from './stamp.json';

const unit = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);

function animate(duration: number, draw: (t: number) => void, signal: AbortSignal) {
  return new Promise<void>((done) => {
    const start = performance.now();
    const tick = (now: number) => {
      if (signal.aborted) { done(); return; }
      const t = prefersReducedMotion() || document.hidden ? 1 : unit((now - start) / duration);
      draw(t);
      if (t < 1) requestAnimationFrame(tick);
      else done();
    };
    tick(start);
  });
}

// The GPU only draws the chosen object. All the other links stay ordinary
// images, so the page reflows naturally and costs nothing to draw at rest.
function carry(view: Viewport, index: number, source: HTMLImageElement) {
  const { canvas } = view;
  const box = source.getBoundingClientRect();
  const width = Math.min(innerWidth * 1.19, innerHeight * 1.07, 1040);
  const height = width / 1.25;
  const slug = view.pieces[index].name;
  const plates = slug === 'kinetikare';
  const stamp = slug === 'travel-journal';
  const wrap = document.createElement('div');
  wrap.dataset.objectCarry = slug;
  wrap.style.cssText = 'position:fixed;inset:0;z-index:80;pointer-events:none;overflow:hidden';
  wrap.setAttribute('aria-hidden', 'true');
  const paper = document.createElement('div');
  paper.style.cssText = 'position:absolute;inset:0;background:var(--studio);opacity:0';
  const shadow = 'drop-shadow(6px 16px 13px rgba(14,28,56,.21))';
  canvas.style.cssText = 'position:absolute;left:50%;top:50%;max-width:none;filter:' + shadow;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  view.resize(width, height);
  wrap.append(paper, canvas);
  document.body.append(wrap);
  const x = box.left + box.width / 2 - innerWidth / 2;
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
  async function land(signal: AbortSignal) {
    const target = await landingFrame(slug);
    if (signal.aborted) return;
    const end = !target ? .35 : plates ? target.width / width : target.height / (height * detailScale);
    if (plates) {
      const clip = document.querySelector<HTMLVideoElement>('[data-case-hero] video');
      if (clip && clip.readyState >= 2 && clip.currentTime > .2) clip.currentTime = 0;
    }
    const toX = target ? target.left + target.width * .5 - innerWidth * .5 : 0;
    const toY = target ? target.top + target.height * .5 - innerHeight * .5 : 0;
    await animate(plates ? 600 : stamp ? 520 : 440, (t) => {
      const u = ease(t);
      if (t > .48) canvas.style.filter = 'none';
      if (plates) view.draw(index, 1, 0, 1 + t);
      place(toX * u, toY * u, 1 + (end - 1) * u, stamp ? u * angle : 0);
      paper.style.opacity = String(1 - ease(unit(t * 1.6)));
      canvas.style.opacity = String(1 - ease(unit(plates || stamp ? (t - .75) * 4 : (t - .42) / .58)));
    }, signal);
  }
  function snapshot() {
    const frame = document.createElement('canvas');
    frame.width = Math.min(canvas.width, 1060);
    frame.height = Math.round(frame.width / 1.25);
    const ctx = frame.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(canvas, 0, 0, frame.width, frame.height);
    frame.style.width = width + 'px';
    frame.style.maxWidth = 'min(119vw,107vh)';
    frame.style.filter = shadow;
    return frame;
  }
  return { lift, land, snapshot, remove() { source.style.visibility = ''; wrap.remove(); } };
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
    const image = index >= 0 && stage.querySelector<HTMLImageElement>(`[data-object="${slug}"] img`);
    return image && image.offsetWidth ? { image, index } : null;
  };
  const back = returningObject();
  const home = back && find(back.slug);
  if (home) {
    const rect = home.image.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) {
      const surface = carry(view, home.index, home.image);
      try {
        await animate(470, t => surface.lift(1 - t), signal);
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
    const surface = carry(view, part.index, part.image);
    try {
      await animate(465, surface.lift, navigation);
      if (navigation.aborted) return;
      const plates = slug === 'kinetikare';
      const [arrived] = await Promise.all([
        commit(surface.snapshot()),
        animate(plates ? 575 : 235, t => {
          view.draw(part.index, 1, .29 * Math.sin(Math.PI * t), plates ? unit(t * 1.14) : 0);
        }, navigation),
      ]);
      if (arrived && !navigation.aborted && !prefersReducedMotion()) await surface.land(navigation);
    } finally {
      off();
      surface.remove();
      flying = false;
      if (disposed) view.release();
    }
  });
}
