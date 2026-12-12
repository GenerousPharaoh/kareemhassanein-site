'use client';

import { Fragment, useEffect, useRef } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { getGsap, useGsap } from '@/lib/gsap';
import { HorizonGL, type HorizonTile, type HorizonView } from '@/lib/gl/horizon';
import s from './Horizon.module.css';

/** A screen for the scene: its image path without the width, which the browser picks. */
export type SceneTile = { base: string; device: 'desktop' | 'phone'; ratio: number; ground: string };

type Props = { tiles: SceneTile[]; name: string; line: string; bookingHref: string };

/** Where the camera starts: looking down at the screens, a little higher, turned slightly. */
const START = { pitch: -44, roll: -5, lift: 0.4, boost: 3.6, exposure: 0, wave: 0 };
/** Forward speed at rest, in world units a second, and the sideways drift of the rows. */
const CRUISE = 0.3;
const DRIFT = 0.14;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The opening: the camera starts low over a floor of client screens, lifts its eyes to the horizon,
 * where the rows of screens on the floor and the ceiling meet, and the name settles on that line.
 */
export function Horizon({ tiles, name, line, bookingHref }: Props) {
  const root = useRef<HTMLElement>(null);
  const finishOpening = useRef<(() => void) | null>(null);
  const started = useRef(false);
  const words = name.split(' ');

  useEffect(() => {
    const finish = () => finishOpening.current?.();
    const onScroll = () => { if (window.scrollY > 40) finish(); };
    const onVisibility = () => { if (document.hidden) finish(); };
    const unsubscribe = subscribeMotionPreference(() => { if (prefersReducedMotion()) finish(); });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => { unsubscribe(); window.removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);

  useGsap(root, ({ reduce, mobile }) => {
    const { gsap } = getGsap();
    const el = root.current!;
    // Keep the same view for still visits without uploading a wall of textures.
    const still = () => {
      el.setAttribute('data-still', '');
      return () => el.removeAttribute('data-still');
    };
    if (reduce) {
      started.current = true;
      return still();
    }
    // A fresh canvas for every run: a context handed back on cleanup cannot be used again
    const canvas = document.createElement('canvas');
    canvas.className = s.scene;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('data-scene', '');
    el.prepend(canvas);
    const title = el.querySelector<HTMLElement>('[data-hero-name]')!;
    const html = document.documentElement;
    const firstRun = !started.current;
    started.current = true;
    const allowOpening = firstRun && window.scrollY < 40 && !html.hasAttribute('data-route-arrival') && !html.hasAttribute('data-opening-expired');

    let scene: HorizonGL | null = null;
    try {
      if (HorizonGL.supported(canvas)) {
        // Displays at 150% and above get the larger screen images, so the nearest rows stay sharp
        const big = window.innerWidth * (window.devicePixelRatio || 1) > 1700;
        const pageWidth = mobile ? 320 : big ? 960 : 640;
        const phoneWidth = mobile ? 160 : big ? 320 : 240;
        const list: HorizonTile[] = tiles.map((t) => ({
          src: `${t.base}-${t.device === 'phone' ? phoneWidth : pageWidth}.webp`,
          ratio: t.ratio,
          ground: t.ground,
          device: t.device,
        }));
        scene = new HorizonGL(canvas, list, getComputedStyle(el).backgroundColor.startsWith('rgb') ? rgbHex(getComputedStyle(el).backgroundColor) : '#0c0c0b', Math.min(window.devicePixelRatio || 1, mobile ? 2 : 1.75));
      }
    } catch {
      scene = null;
    }
    if (!scene) {
      canvas.remove();
      return still();
    }

    // The view the scene draws: the opening's camera with a slow sway of the eye on top
    const intro = allowOpening ? { ...START } : { pitch: 0, roll: 0, lift: 0, boost: 0, exposure: 1, wave: 1 };
    const view: HorizonView = { pitch: 0, roll: 0, lift: 0, exposure: 1, travel: 0, drift: 0, wave: 1 };
    let exit = 0;
    let clock = 0;
    const compose = () => {
      view.pitch = intro.pitch + Math.sin(clock * 0.21) * 0.45;
      view.roll = intro.roll + Math.sin(clock * 0.17 + 1.3) * 0.3;
      view.lift = intro.lift;
      view.exposure = intro.exposure;
      view.wave = intro.wave;
    };

    // The horizon sits behind the middle of the name, wherever the layout puts it
    const size = () => {
      const box = el.getBoundingClientRect();
      const t = title.getBoundingClientRect();
      scene!.resize(el.clientWidth, el.clientHeight, t.top - box.top + t.height * 0.5);
    };
    size();
    compose();
    scene.render(view);

    let ticking = false;
    // Outside the running loop (covered), draw on demand until images settle
    let queued = 0;
    const draw = () => {
      if (ticking || queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        if (ticking) return;
        compose();
        if (scene!.render(view)) draw();
      });
    };
    scene.onLoad = draw;
    // A resize clears the canvas, so it is drawn again before that frame is shown
    const ro = new ResizeObserver(() => { size(); compose(); scene!.render(view); draw(); });
    ro.observe(el);
    ro.observe(title);
    let disposed = false;
    void document.fonts.ready.then(() => {
      if (!disposed) { size(); draw(); }
    });

    const disposeScene = () => {
      disposed = true;
      cancelAnimationFrame(queued);
      ro.disconnect();
      scene!.dispose();
      canvas.remove();
    };


    // Scrolling moves the camera along the rows (back again when scrolling up)
    const m = { scrollV: 0 };
    let lastY = window.scrollY;
    const step = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs, 50) / 1000;
      if (!dt) return;
      const y = window.scrollY;
      m.scrollV += (clamp((y - lastY) / dt, -4000, 4000) - m.scrollV) * (1 - Math.exp(-dt / 0.14));
      lastY = y;
      clock += dt;
      view.travel += (CRUISE + intro.boost + m.scrollV * 0.0016) * dt;
      view.drift += DRIFT * dt;
      compose();
      scene!.render(view);
    };

    let inView = true;
    const sync = () => {
      const on = inView && !document.hidden && exit < 1;
      if (on === ticking) return;
      ticking = on;
      if (on) {
        lastY = window.scrollY;
        gsap.ticker.add(step);
      } else gsap.ticker.remove(step);
    };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    sync();

    // As the work list rises over the scene, it dims (scrolling already carries the camera forward)
    gsap.fromTo(el.querySelector('[data-dim]'), { opacity: 0 }, {
      opacity: 0.7, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true, onUpdate: (self) => { exit = self.progress; sync(); draw(); } },
    });

    let arrival: gsap.core.Timeline | null = null;
    let waitForTiles: gsap.core.Tween | undefined;
    if (allowOpening) {
      el.setAttribute('data-opening', '');
      finishOpening.current = () => {
        el.removeAttribute('data-opening');
        if (!arrival) return;
        waitForTiles?.kill();
        arrival.kill();
        arrival = null;
        gsap.to(intro, { pitch: 0, roll: 0, lift: 0, boost: 0, exposure: 1, wave: 1, duration: 0.5, ease: 'power2.out', overwrite: true });
      };
      // The title stays fixed while the camera and client screens come into view.
      arrival = gsap.timeline({ onComplete: () => { el.removeAttribute('data-opening'); arrival = null; }, paused: true })
        .to(intro, { exposure: 1, duration: 0.6, ease: 'power2.out' }, 0)
        .to(intro, { wave: 1, duration: 2.3, ease: 'none' }, 0)
        .to(intro, { boost: 0, duration: 2.7, ease: 'power2.out' }, 0)
        .to(intro, { pitch: 0, roll: 0, lift: 0, duration: 2.3, ease: 'power3.inOut' }, 0.1);
      const begun = performance.now();
      const ready = () => {
        if (!arrival) return;
        const { loaded, total } = scene!.progress();
        if (loaded >= total * 0.6 || performance.now() - begun > 600) arrival.play();
        else waitForTiles = gsap.delayedCall(0.06, ready);
      };
      ready();
    }

    return () => {
      waitForTiles?.kill();
      arrival?.kill();
      el.removeAttribute('data-opening');
      finishOpening.current = null;
      gsap.ticker.remove(step);
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      disposeScene();
    };
  });

  return (
    <section ref={root} className={s.hero} aria-labelledby="hero-title" data-theme="dark">
      <noscript><div className={s.still} aria-hidden="true" /></noscript>
      <div className={s.shade} aria-hidden="true" />
      <div className={s.identity}>
        <h1 id="hero-title" className={s.name} aria-label={name} data-hero-name>
          {words.map((word, i) => (
            <Fragment key={word}>
              <span className={s.word} aria-hidden="true">{word}</span>
              {i < words.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </h1>
        <p className={s.line}>{line}</p>
        <div className={s.actions}>
          <ButtonLink href={bookingHref} arrow track="hero-book">Book a call</ButtonLink>
          <ButtonLink href="#selected-work" variant="text" track="hero-work">Selected work<span aria-hidden="true">↓</span></ButtonLink>
        </div>
      </div>
      <div className={s.dim} data-dim aria-hidden="true" />
    </section>
  );
}

function rgbHex(rgb: string) {
  const [r, g, b] = rgb.match(/\d+(\.\d+)?/g)!.map(Number);
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}
