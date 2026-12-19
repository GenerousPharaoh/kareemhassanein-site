'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import type { Viewport } from '@/components/work/objects/viewport';
import { stillUrl } from '@/components/media/Picture';
import previews from '@/content/hero-previews.json';
import compact from '@/content/hero-sizes.json';
import { KhEmblem } from '@/components/site/Mark';
import { MotionControl } from '@/components/site/MotionControl';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useStudies } from './studies/useStudies';
import s from './Home.module.css';

const scenes = [
  { slug: 'kinetikare', name: 'KinetiKare Physiotherapy', scope: 'A patient education platform' },
  { slug: 'techniques-combat', name: 'Techniques Combat', scope: 'Shopify store' },
  { slug: 'tax-relief-counsel', name: 'Tax Relief Counsel', scope: 'Tax law firm · Washington, D.C.' },
  { slug: 'folio', name: 'Folio', scope: 'Private job search app' },
  { slug: 'endorphins', name: 'Endorphins', scope: 'Physiotherapy clinic' },
  { slug: 'travel-journal', name: 'David & Daria', scope: 'Travel journal · Private preview' },
] as const;

// Capture early taps before React can intercept them while the homepage
// bundle loads. The outline confirms the choice without changing the
// server markup. The section ref hands control to React before the next tap.
const earlyPicker = `(() => {
  const hero = document.currentScript.closest('[data-scene]');
  const choices = Array.from(hero.querySelectorAll('[data-choice]'));
  let index = 0, mark;
  function remember(event) {
    if (!(event.target instanceof Element) || !hero.contains(event.target)) return;
    const button = event.target.closest('[data-choice], [data-step]');
    if (!button) return;
    event.stopPropagation();
    const count = choices.length;
    index = button.hasAttribute('data-choice') ? choices.indexOf(button)
      : (index + Number(button.dataset.step) + count) % count;
    mark?.cancel();
    mark = choices[index].animate({ outline: '2px solid currentColor', outlineOffset: '-2px' },
      { duration: 0, fill: 'forwards' });
  }
  window.addEventListener('click', remember, true);
  hero.takeChoice = () => {
    window.removeEventListener('click', remember, true);
    delete hero.takeChoice;
    mark?.cancel();
    return index;
  };
})();`;

function Arrow({ turn = 0 }: { turn?: number }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 12h17.5M13 4.5l7.5 7.5-7.5 7.5" transform={`rotate(${turn} 12 12)`}
        stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Reuse the same DST2 mesh and lighting as the transition on /work.
// Until the model is ready the matching C++ render fills the same space.
function Glove({ play, active, ready }: { play: boolean; active: boolean; ready: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const surface = useRef<Promise<Viewport> | null>(null);
  const lifetime = useRef<AbortController | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    lifetime.current = new AbortController();
    const lost = () => { delete canvas.dataset.ready; };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      lifetime.current?.abort();
      canvas.removeEventListener('webglcontextlost', lost);
      void surface.current?.then(view => view.release()).catch(() => {});
      surface.current = null;
    };
  }, []);

  useEffect(() => {
    if (!play || !ready) return;
    const canvas = ref.current!;
    if (!active && surface.current) return;
    let frame = 0;
    let resize: ResizeObserver | undefined;
    const { signal } = lifetime.current!;
    let cancelled = false;
    const start = async () => {
      // Prepare the shader during the quiet part of the opening shot.
      // A manual change can also request it immediately. Reuse the buffers
      // across pauses and repeat visits to this scene.
      surface.current ??= import('@/components/work/objects/viewport')
        .then(({ viewport }) => viewport(canvas, signal, 'techniques-combat'));
      const view = await surface.current;
      if (cancelled || signal.aborted) return;
      const id = view.pieces.findIndex(item => item.name === 'techniques-combat');
      const clock = canvas.closest('section')?.querySelector('[data-clock]')?.getAnimations()[0];
      const size = () => view.resize(canvas.clientWidth, canvas.clientHeight);
      size();
      if (active) {
        resize = new ResizeObserver(size);
        resize.observe(canvas);
      }
      const render = () => {
        const u = active ? Number(clock?.effect?.getComputedTiming().progress ?? 0) : 0;
        view.draw(id, .97 * u);
        if (!canvas.hasAttribute('data-ready')) canvas.dataset.ready = '';
        if (active) frame = requestAnimationFrame(render);
      };
      frame = requestAnimationFrame(render);
    };
    const timer = window.setTimeout(() => void start().catch(() => {
      if (!signal.aborted) {
        surface.current = null;
        delete canvas.dataset.ready;
      }
    }), active ? 0 : 2800);
    return () => {
      window.clearTimeout(timer);
      resize?.disconnect();
      cancelAnimationFrame(frame);
      cancelled = true;
    };
  }, [play, active, ready]);

  return (
    <div className={s.glove}>
      <Image alt="" src={ready ? '/objects/techniques-combat.webp' : '/objects/previews/techniques-combat.webp'} width={750} height={600} unoptimized loading="eager" draggable={false} />
      <canvas ref={ref} />
    </div>
  );
}

type Project = typeof scenes[number]['slug'];

// These projects pair a moving tablet with a complementary phone still.
// The other three have dedicated recordings of the mobile interaction.
const phoneStills: Partial<Record<Project, string>> = {
  'techniques-combat': 'home-hero',
  'tax-relief-counsel': 'audits-top',
  endorphins: 'lp-physio',
};

type ScreenProps = {
  current: number;
  prepared: number | null;
  leaving: number | null;
  play: boolean;
};

// Match the layout of the device screens, including the extra width at the
// near edge of the perspective. Only one poster is fetched per screen.
const portrait = '(max-width: 559px), (min-height: 680px) and (max-aspect-ratio: 1/1)';
function screenSizes(stacked: string, wide: string) {
  return portrait.split(', ').map(query => `${query} ${stacked}`).concat(wide).join(', ');
}
const tabletSizes = screenSizes('min(74vw, 990px)', 'min(39vw, 1000px)');
const phoneSizes = screenSizes('min(21vw, 275px)', 'min(11vw, 270px)');

// Reels have a one-day browser cache. Update a recording and its poster
// together without invalidating the other projects' clips.
function reelAsset(reel: string, type: 'webp' | 'mp4', suffix = '') {
  const revision = /\/(tax-relief-counsel|travel-journal)$/.test(reel) ? 7 : 6;
  return reel + suffix + '.' + type + '?v=' + revision;
}

// Measure the screen before its rotation. The bounding box of a tilted
// phone includes part of its height and can push it into the next tier.
function recordingUrl(reel: string, phone: boolean, width: number) {
  const sizes = phone ? compact.phone : compact.tablet;
  const small = sizes.find(w => w >= width);
  const standard = phone ? 390 : 896;
  return reelAsset(reel, 'mp4', small ? '-' + small : width > standard ? '-hd' : '');
}

function Recording({ reel, phone, active, play }: {
  reel: string; phone: boolean; active: boolean; play: boolean;
}) {
  const media = useRef<HTMLVideoElement>(null);
  const previous = useRef(false);
  useEffect(() => {
    const video = media.current!;
    const start = active && !previous.current;
    previous.current = active;
    if (start && video.hasAttribute('data-ready')) {
      delete video.dataset.ready;
      video.currentTime = 0;
    }
    if (!play) return;
    const load = () => {
      // Recheck a prepared clip at handoff in case the phone has rotated.
      // A resize or a pause during playback must never restart the take.
      if (video.hasAttribute('src') && !start) return;
      const pixels = video.parentElement!.clientWidth * window.devicePixelRatio;
      const url = recordingUrl(reel, phone, pixels);
      if (video.getAttribute('src') === url) return;
      video.preload = 'auto';
      video.src = url;
    };
    if (!active) {
      // Load the next take during the hold, clear of the opening render.
      const timer = window.setTimeout(load, 2300);
      return () => window.clearTimeout(timer);
    }
    if (video.ended) return;
    load();
    video.muted = true;
    // A playing event can precede the first painted frame. Keep the matching
    // poster until the decoder hands a frame to the compositor.
    let frame: number | undefined;
    const reveal = () => { video.dataset.ready = ''; };
    const playing = () => {
      if (typeof video.requestVideoFrameCallback === 'function') frame = video.requestVideoFrameCallback(reveal);
      else reveal();
    };
    if (!video.hasAttribute('data-ready')) video.addEventListener('playing', playing, { once: true });
    void video.play().catch(() => { /* The matching first frame remains. */ });
    return () => {
      video.removeEventListener('playing', playing);
      if (frame !== undefined) video.cancelVideoFrameCallback(frame);
      video.pause();
    };
  }, [active, play, reel, phone]);

  return (
    <video ref={media} muted playsInline disablePictureInPicture preload="none"
      onError={event => { delete event.currentTarget.dataset.ready; }} />
  );
}

function Device({ phone, current, prepared, leaving, play }: ScreenProps & { phone?: boolean }) {
  return (
    <div className={phone ? s.phone : s.tablet} data-device={phone ? 'phone' : 'tablet'}>
      <div className={s.chassis} />
      <div className={s.display}>
        {scenes.map(({ slug }, i) => {
          const active = current === i;
          const outgoing = leaving === i;
          // During the opening only the visible device pair competes with the
          // signature. Prepare one neighbour once the reel is actually playing.
          const next = play && leaving === null && i === (current + 1) % scenes.length;
          if (!active && !outgoing && !next && prepared !== i) return null;
          const still = phone && phoneStills[slug];
          const reel = '/objects/hero/reels/' + slug + (phone ? '-phone' : '');
          const width = phone ? 390 : 896;
          // A direct jump can beat both the poster and the first video frame.
          const preview = phone ? previews[slug].phone : previews[slug].tablet;
          const shot = `/work-media/${slug}/${still}--phone`;
          const image = still ? stillUrl(shot, width) : reelAsset(reel, 'webp');
          const large = still ? stillUrl(shot, 780) : reelAsset(reel, 'webp', '-hd');
          const largeWidth = still ? 780 : phone ? 624 : 1440;
          const sizes = phone ? compact.phone : compact.tablet;
          const posters = sizes.map(w => `${reelAsset(reel, 'webp', '-' + w)} ${w}w`);
          posters.push(`${image} ${width}w`, `${large} ${largeWidth}w`);
          return (
            <div key={slug} className={s.page} data-shot={slug}
              data-current={active || undefined} data-outgoing={outgoing || undefined}>
              <div className={s.capture} style={{ backgroundImage: `url(${preview})` }}>
                <picture>
                  <source type="image/webp" sizes={phone ? phoneSizes : tabletSizes}
                    srcSet={posters.join(', ')} />
                  <Image alt="" unoptimized src={image} width={width} height={phone ? 844 : 560}
                    loading="eager" fetchPriority={active ? 'high' : 'low'} draggable={false} />
                </picture>
                {!still && (active || next || outgoing) && (
                  <Recording reel={reel} phone={!!phone} active={active} play={play && !outgoing} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// The phone finishes at 35 + 310ms and the foreground at 80 + 270ms.
// Allow two more frames at 60Hz before starting a queued change.
const RELEASE = 385;

function advance(current: number, step: number, animate: boolean) {
  return {
    current: (current + step + scenes.length) % scenes.length,
    leaving: animate ? current : null,
    direction: Math.sign(step),
    pending: 0,
  };
}

export function Introduction() {
  const root = useRef<HTMLElement>(null);
  const [{ current, leaving, direction }, select] = useState({
    current: 0, leaving: null as number | null, direction: 0, pending: 0,
  });
  const attach = useCallback((hero: (HTMLElement & { takeChoice?: () => number }) | null) => {
    root.current = hero;
    const first = hero?.takeChoice?.();
    // A tap before hydration chooses the opening object, just like a tap
    // during the entrance. Keep the shared animation running.
    if (first) select(shot => ({ ...shot, current: first }));
  }, []);
  const [visible, setVisible] = useState(false);
  const [reading, setReading] = useState(false);
  const [prepared, setPrepared] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const project = scenes[current];
  const play = !reduced && visible && !reading;
  useStudies(root, project.slug, scenes[(current + 1) % scenes.length].slug, play, !reduced);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const change = (step: number, target?: number) => {
    // A choice during the opening becomes the first project. The devices
    // and selected object keep the original entrance timing.
    if (target !== undefined && document.documentElement.hasAttribute('data-opening')) {
      select(shot => ({ ...shot, current: target }));
      return;
    }
    if (reduced) root.current?.removeAttribute('data-keep-frame');
    select(shot => {
      // A direct choice supersedes queued steps. Arrow taps still add up.
      const jump = target === undefined ? step : target - shot.current;
      if (play && shot.leaving !== null) {
        const pending = target === undefined ? (shot.pending + step) % scenes.length : jump;
        return { ...shot, pending };
      }
      return jump ? advance(shot.current, jump, play) : shot;
    });
  };

  // Only the first full page load or an intentional reload has an opening.
  // The head opts in before paint so hydration never restarts it.
  useEffect(() => {
    const page = document.documentElement;
    if (!page.hasAttribute('data-opening')) return;
    const controller = new AbortController();
    const finish = () => {
      controller.abort();
      page.removeAttribute('data-opening');
    };
    const arrival = root.current!.querySelector('[data-active]')?.getAnimations()[0];
    if (reduced || !arrival || window.scrollY > 0) return finish();
    // Let the compositor lead even if hydration is late. The foreground
    // arrives last. Input can go straight to the fully working page.
    void arrival.finished.then(finish, finish);
    // The opening previews are already usable. Other input skips ahead.
    const skip = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('[data-project-picker]') &&
          event.type !== 'keydown') return;
      finish();
    };
    for (const event of ['pointerdown', 'click', 'keydown', 'focusin', 'scroll', 'pagehide']) {
      window.addEventListener(event, skip, { passive: true, signal: controller.signal });
    }
    // Cached artwork is already travelling with the device. On a slower
    // connection soften just the first frames still missing at hydration.
    const images = root.current!.querySelectorAll<HTMLImageElement>('[data-current] picture img, [data-active] img');
    images.forEach((image) => {
      if (!image.complete) image.addEventListener('load', () => {
        image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      }, { once: true, signal: controller.signal });
    });
    return finish;
  }, [reduced]);

  // A pause holds both the shot and its progress bar. When motion is
  // already off, a manual change should instead show a composed still.
  useEffect(() => {
    if (play) root.current?.setAttribute('data-keep-frame', '');
  }, [play]);

  // Keep both previous frames opaque until the last part of the change,
  // the incoming object, has settled (Home.module.css). Queued taps follow.
  useEffect(() => {
    if (leaving === null) return;
    const release = window.setTimeout(() => {
      select(shot => shot.pending
        ? advance(shot.current, shot.pending, play)
        : { ...shot, leaving: null });
    }, RELEASE);
    return () => window.clearTimeout(release);
  }, [leaving, play]);

  const screens = { current, prepared, leaving, play };
  const next = (current + 1) % scenes.length;
  const previous = (current + scenes.length - 1) % scenes.length;
  const full = (i: number) => i === current || i === leaving || i === prepared || (play && leaving === null && i === next);
  const prepare = (i: number) => {
    if (!document.documentElement.hasAttribute('data-scrolling')) setPrepared(i);
  };

  const layer = (index: number) => ({
    className: s.world,
    style: { '--slot': (index + .5) / scenes.length } as CSSProperties,
    'data-active': current === index || undefined,
    'data-leaving': leaving === index || undefined,
  });

  useEffect(() => {
    const intro = root.current!;
    let inView = false;
    // An open navigation sheet covers the hero but does not change its intersection.
    const main = intro.closest('main');
    const page = document.documentElement;
    const sync = () => setVisible(inView && !document.hidden && !main?.inert && !page.hasAttribute('data-opening'));
    const covering = new MutationObserver(sync);
    covering.observe(page, { attributes: true, attributeFilter: ['data-opening'] });
    if (main) covering.observe(main, { attributes: true, attributeFilter: ['inert'] });
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }, { rootMargin: '-64px 0px 0px' });
    // The caption and controls can remain on screen after the devices leave.
    observer.observe(intro.querySelector('[data-device="tablet"]') ?? intro);
    document.addEventListener('visibilitychange', sync);
    return () => {
      covering.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <section ref={attach} className={s.intro} data-theme="dark" data-scene={project.slug}
      data-initial={direction === 0 || undefined} data-reverse={direction < 0 || undefined}
      data-playing={play || undefined} data-changing={leaving !== null || undefined}
      onTouchStart={e => {
        const p = e.touches[0];
        touch.current = e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null;
      }}
      onTouchEnd={e => {
        if (!touch.current) return;
        const p = e.changedTouches[0];
        const dx = p.clientX - touch.current.x, dy = p.clientY - touch.current.y;
        if (Math.abs(dx) > Math.max(56, Math.abs(dy) * 1.65)) change(dx < 0 ? 1 : -1);
        touch.current = null;
      }}>
      <div aria-hidden="true" className={s.art}>
        <i className={s.courtyard} />
        <i className={s.sunset} />
        <i className={s.counsel} />
      </div>
      <div className={s.light} aria-hidden="true" />
      <div className={s.cover} aria-hidden="true"><KhEmblem className={s.imprint} crop /></div>

      <div className={s.body}>
        <Link prefetch={false} href={`/work/${project.slug}`} aria-label={project.name}
          className={s.open} tabIndex={-1} draggable={false}>
          <div className={s.stage} aria-hidden="true">
            <Device {...screens} />
            <Device {...screens} phone />
            {scenes.map(({ slug }, i) => (
              <div {...layer(i)} key={slug} data-project={slug}>
                {slug === 'techniques-combat' ? (
                  <Glove play={play} active={project.slug === slug} ready={full(i)} />
                ) : (
                  <div className={s.model} itemScope itemType="https://schema.org/ImageObject">
                    {slug === 'kinetikare' && (
                      <>
                        <meta itemProp="creditText" content="BodyParts3D, © 2008 Database Center for Life Science" />
                        <link itemProp="license" href="https://creativecommons.org/licenses/by-sa/2.1/jp/" />
                        <link itemProp="isBasedOn" href="/objects/hero/kinetikare.txt" />
                      </>
                    )}
                    <Image itemProp="contentUrl" src={`/objects/${full(i) ? 'hero' : 'previews'}/${slug}.webp`} width={1150} height={920}
                      unoptimized alt="" draggable={false} loading="eager" fetchPriority={current === i ? 'high' : 'low'} />
                    <div data-stage="" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </Link>
        <div className={s.copy}>
          <div className={s.story}>
            <h1 className={s.headline}>
              <span>I build</span>
              <span className={s.word}> websites</span>
              <span className={s.word}> and apps.</span>
            </h1>
            <p className={s.summary}>
              I help business owners decide what’s worth building and how it should work. I also manage SEO, AI search and Google Ads.
            </p>
          </div>
          <div className={s.actions}>
            <a data-section-link href="#selected-work" data-track="hero-work">Selected work<Arrow turn={90} /></a>
            <Link href="/services" data-track="hero-services">Services<Arrow turn={-45} /></Link>
          </div>
        </div>
        <div className={s.deck}>
          <div className={s.credit} aria-live={play ? 'off' : 'polite'} aria-atomic="true">
            <Link prefetch={false} href={`/work/${project.slug}`} aria-label={`Read the case study for ${project.name}`}
              onFocus={event => setReading(event.currentTarget.matches(':focus-visible'))}
              onBlur={() => setReading(false)}>
              <span className={s.project}>
                Read the case study
                <small key={project.slug}>{project.scope}</small>
              </span>
              <Arrow turn={-45} />
            </Link>
          </div>
          <div className={s.choices} role="group" aria-label="Selected work" data-project-picker=""
            onFocus={event => setReading(event.target.matches(':focus-visible'))}
            onBlur={() => setReading(false)}
            onKeyDown={event => {
              const { key, currentTarget: group, target } = event;
              const buttons = Array.from(group.querySelectorAll('button'));
              const index = buttons.findIndex(button => button === target);
              if (index < 0 || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return;
              event.preventDefault();
              const step = key === 'ArrowLeft' ? -1 : 1;
              const next = key === 'Home' ? 0 : key === 'End' ? buttons.length - 1
                : (index + buttons.length + step) % buttons.length;
              buttons[next].focus({ preventScroll: true });
              change(0, next);
            }}>
            {scenes.map(({ slug, name }, i) => {
              return (
                <button key={slug} type="button" className={s.choice} data-choice={slug}
                  aria-label={name} aria-current={current === i || undefined}
                  onPointerEnter={() => prepare(i)}
                  onFocus={() => setPrepared(i)}
                  onClick={() => change(0, i)}>
                  <span className={s.detail}>
                    <Image src={`/objects/previews/${slug}.webp`}
                      alt="" unoptimized width={320} height={256}
                      loading="eager" draggable={false} fetchPriority="low" />
                  </span>
                  {current === i && (
                    <span className={s.track} aria-hidden="true">
                      <span data-clock="" onAnimationEnd={() => change(1)} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className={s.controls}>
            <button type="button" data-step="-1" aria-label="Previous project" onPointerEnter={() => prepare(previous)} onFocus={() => setPrepared(previous)} onClick={() => change(-1)}><Arrow turn={180} /></button>
            <MotionControl compact className={s.motion} />
            <button type="button" data-step="1" aria-label="Next project" onPointerEnter={() => prepare(next)} onFocus={() => setPrepared(next)} onClick={() => change(1)}><Arrow /></button>
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: earlyPicker }} />
    </section>
  );
}
