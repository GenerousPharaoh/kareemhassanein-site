'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Viewport } from '@/components/work/objects/viewport';
import { stillUrl } from '@/components/media/Picture';
import { MotionControl } from '@/components/site/MotionControl';
import { SITE, STORE_INTRO } from '@/content/site';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useStudies } from './studies/useStudies';
import s from './Home.module.css';

const scenes = [
  {
    slug: 'kinetikare', name: 'KinetiKare Physiotherapy', scope: 'Condition guides · Google Ads',
    title: ['Web design', '& digital', 'marketing.'],
    summary: SITE.description,
  },
  {
    slug: 'techniques-combat', name: 'Techniques Combat', scope: 'Shopify updates · Ad tracking',
    title: ['Shopify', 'store', 'improvements.'],
    summary: STORE_INTRO,
  },
  {
    slug: 'tax-relief-counsel', name: 'Tax Relief Counsel', scope: 'Consultation forms · Tracking',
    title: ['What does', 'this notice', 'mean?'],
    summary: 'I built a tool that explains IRS notices and shows the response deadline.',
  },
  {
    slug: 'folio', name: 'Folio', scope: 'Job matching · Pay comparisons',
    title: ['Job search', 'by salary', '& fit.'],
    summary: 'I built Folio to rank jobs by pay or how well they match a resumé.',
  },
  {
    slug: 'endorphins', name: 'Endorphins', scope: 'Local search · Ad landing pages',
    title: ['Clinic ads', '& online', 'booking.'],
    summary: 'I connected the clinic’s ad pages to its live appointment calendar.',
  },
  {
    slug: 'travel-journal', name: 'A travel journal', scope: 'Editorial design · Animation',
    title: ['A travel', 'journal', 'in motion.'],
    summary: 'I built the journal around the couple’s photos, with a stamp for each country.',
  },
] as const;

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
function Glove({ play, active }: { play: boolean; active: boolean }) {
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
    if (!play) return;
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
        .then(({ viewport }) => viewport(canvas, signal));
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
    }), active ? 0 : 1220);
    return () => {
      window.clearTimeout(timer);
      resize?.disconnect();
      cancelAnimationFrame(frame);
      cancelled = true;
    };
  }, [play, active]);

  return (
    <div className={s.glove}>
      <Image alt="" src="/objects/techniques-combat.webp" width={750} height={600} unoptimized loading="eager" draggable={false} />
      <canvas ref={ref} />
    </div>
  );
}

type Project = typeof scenes[number]['slug'];

// These projects pair a moving tablet with a complementary phone still.
// The other three have dedicated recordings of the mobile interaction.
const phoneStills: Partial<Record<Project, string>> = {
  'techniques-combat': 'home-hero',
  'tax-relief-counsel': 'foreign-top',
  endorphins: 'lp-physio',
};

type ScreenProps = {
  current: number;
  leaving: number | null;
  play: boolean;
};

// Match the layout of the device screens, including the extra width at the
// near edge of the perspective. Only one poster is fetched per screen.
const portrait = '(max-width: 620px), (max-width: 760px) and (max-aspect-ratio: 6/5), (max-width: 1100px) and (max-aspect-ratio: 9/10)';
function screenSizes(stacked: string, wide: string) {
  return portrait.split(', ').map(query => `${query} ${stacked}`).concat(wide).join(', ');
}
const tabletSizes = screenSizes('74vw', 'min(38vw, 780px)');
const phoneSizes = screenSizes('21vw', 'min(11vw, 225px)');

function Recording({ reel, width, active, play }: {
  reel: string; width: number; active: boolean; play: boolean;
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
      if (video.hasAttribute('src')) return;
      // Decide when preparing a take. Resizing must never restart a playing clip.
      const pixels = video.getBoundingClientRect().width * window.devicePixelRatio;
      const hd = pixels * 1.05 > width;
      video.preload = 'auto';
      video.src = reel + (hd ? '-hd.mp4' : '.mp4?v=2');
    };
    if (!active) {
      // Load the next take during the hold, clear of the opening render.
      const timer = window.setTimeout(load, 1350);
      return () => window.clearTimeout(timer);
    }
    if (video.ended) return;
    load();
    video.muted = true;
    void video.play().catch(() => { /* The matching first frame remains. */ });
    return () => video.pause();
  }, [active, play, reel, width]);

  return (
    <video ref={media} muted playsInline disablePictureInPicture preload="none"
      onPlaying={event => { event.currentTarget.dataset.ready = ''; }} />
  );
}

function Device({ phone, current, leaving, play }: ScreenProps & { phone?: boolean }) {
  return (
    <div className={phone ? s.phone : s.tablet} data-device={phone ? 'phone' : 'tablet'}>
      <div className={s.chassis} />
      <div className={s.display}>
        {scenes.map(({ slug }, i) => {
          const active = current === i;
          const outgoing = leaving === i;
          const next = i === (current + 1) % scenes.length;
          const previous = i === (current + scenes.length - 1) % scenes.length;
          if (!active && !outgoing && !next && !previous) return null;
          const still = phone && phoneStills[slug];
          const reel = '/objects/hero/reels/' + slug + (phone ? '-phone' : '');
          const width = phone ? 390 : 896;
          const shot = `/work-media/${slug}/${still}--phone`;
          const image = still ? stillUrl(shot, width) : reel + '.webp?v=2';
          const large = still ? stillUrl(shot, 780) : reel + '-hd.webp';
          const largeWidth = still ? 780 : phone ? 624 : 1440;
          return (
            <div key={slug} className={s.page} data-shot={slug}
              data-current={active || undefined} data-outgoing={outgoing || undefined}>
              <div className={s.capture}>
                <picture>
                  <source type="image/webp" sizes={phone ? phoneSizes : tabletSizes}
                    srcSet={`${image} ${width}w, ${large} ${largeWidth}w`} />
                  <Image alt="" unoptimized src={image} width={width} height={phone ? 844 : 560}
                    loading="eager" fetchPriority={active ? 'high' : 'low'} draggable={false} />
                </picture>
                {!still && (active || next || outgoing) && (
                  <Recording reel={reel} width={width} active={active} play={play && !outgoing} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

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
  const [visible, setVisible] = useState(false);
  const [reading, setReading] = useState(false);
  const reduced = useReducedMotion();
  const project = scenes[current];
  const play = !reduced && visible && !reading;
  useStudies(root, project.slug, scenes[(current + 1) % scenes.length].slug, play);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const change = (step: number) => {
    if (reduced) root.current?.removeAttribute('data-keep-frame');
    select(shot => {
      // Coalesce rapid taps while the old page is still partly exposed.
      if (play && shot.leaving !== null) {
        return { ...shot, pending: (shot.pending + step) % scenes.length };
      }
      return advance(shot.current, step, play);
    });
  };

  // The head sets this before first paint. Route transitions, back navigation
  // and resuming playback already have a frame to start from.
  useEffect(() => {
    const page = document.documentElement;
    if (!page.hasAttribute('data-opening')) return;
    const finish = () => page.removeAttribute('data-opening');
    if (reduced) return finish();
    // Cached artwork is already travelling with the device. On a slower
    // connection soften just the first frames still missing at hydration.
    const controller = new AbortController();
    const images = root.current!.querySelectorAll<HTMLImageElement>('[data-current] picture img, [data-active] img');
    images.forEach((image) => {
      if (!image.complete) image.addEventListener('load', () => {
        image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      }, { once: true, signal: controller.signal });
    });
    const expiry = window.setTimeout(finish, 1400);
    return () => {
      controller.abort();
      window.clearTimeout(expiry);
      finish();
    };
  }, [reduced]);

  // A pause holds both the shot and its progress bar. When motion is
  // already off, a manual change should instead show a composed still.
  useEffect(() => {
    if (play) root.current?.setAttribute('data-keep-frame', '');
  }, [play]);

  // The phone follows the tablet by 65ms. Keep both previous frames
  // opaque until the longer of the two reveals is finished.
  useEffect(() => {
    if (leaving === null) return;
    const release = window.setTimeout(() => {
      select(shot => shot.pending
        ? advance(shot.current, shot.pending, play)
        : { ...shot, leaving: null });
    }, 590);
    return () => window.clearTimeout(release);
  }, [leaving, play]);

  const screens = { current, leaving, play };

  const layer = (index: number) => ({
    className: s.world,
    'data-active': current === index || undefined,
    'data-leaving': leaving === index || undefined,
  });

  useEffect(() => {
    const intro = root.current!;
    let inView = false;
    // An open navigation sheet covers the hero but does not change its intersection.
    const main = intro.closest('main');
    const sync = () => setVisible(inView && !document.hidden && !main?.inert);
    const covering = new MutationObserver(sync);
    if (main) covering.observe(main, { attributes: true, attributeFilter: ['inert'] });
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }, { rootMargin: '-64px 0px 0px' });
    observer.observe(intro);
    document.addEventListener('visibilitychange', sync);
    return () => {
      covering.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <section ref={root} className={s.intro} data-theme="dark" data-scene={project.slug}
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

      <div className={s.body}>
        <Link prefetch={false} href={`/work/${project.slug}`} aria-label={project.name}
          className={s.open} tabIndex={-1} draggable={false}>
          <div className={s.stage} aria-hidden="true">
            <Device {...screens} />
            <Device {...screens} phone />
            {scenes.map(({ slug }, i) => (
              <div {...layer(i)} key={slug} data-project={slug}>
                {slug === 'techniques-combat' ? (
                  <Glove play={play} active={project.slug === slug} />
                ) : (
                  <div className={s.model} itemScope itemType="https://schema.org/ImageObject">
                    {slug === 'kinetikare' && (
                      <>
                        <meta itemProp="creditText" content="BodyParts3D, © 2008 Database Center for Life Science" />
                        <link itemProp="license" href="https://creativecommons.org/licenses/by-sa/2.1/jp/" />
                        <link itemProp="isBasedOn" href="/objects/hero/kinetikare.txt" />
                      </>
                    )}
                    <Image itemProp="contentUrl" src={`/objects/hero/${slug}.webp`} width={1150} height={920}
                      unoptimized alt="" draggable={false} loading="eager" fetchPriority={i ? 'low' : 'high'} />
                    <div data-stage="" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </Link>
        <div className={s.copy}>
          {/* The introduction sets the height and stays the single page heading.
              Subsequent captions share its baselines and leave both links fixed. */}
          <div className={s.story}>
            {scenes.map(({ slug, title, summary }, i) => {
              if (i !== 0 && i !== current && i !== leaving) return null;
              const Title = i === 0 ? 'h1' : 'p';
              return (
                <div key={slug} className={s.message} data-story={slug}
                  data-current={current === i || undefined} data-outgoing={leaving === i || undefined}
                  aria-hidden={i !== 0 && current !== i ? true : undefined}>
                  <Title className={s.headline}>
                    <span>{title[0]}</span>{' '}
                    <span className={s.word}>{title[1]}</span>{' '}
                    <span className={s.word}>{title[2]}</span>
                  </Title>
                  <p className={s.summary}>{summary}</p>
                </div>
              );
            })}
          </div>
          <div className={s.actions}>
            <a data-section-link href="#selected-work" data-track="hero-work">Selected work<Arrow turn={90} /></a>
            <Link href="/services" data-track="hero-services">Services<Arrow turn={-45} /></Link>
          </div>
        </div>
        <div className={s.deck}>
          <div className={s.credit} aria-live={play ? 'off' : 'polite'} aria-atomic="true">
            <Link prefetch={false} href={`/work/${project.slug}`}
              onFocus={event => setReading(event.currentTarget.matches(':focus-visible'))}
              onBlur={() => setReading(false)}>
              <span key={project.slug} className={s.project}>
                {project.name}
                <small>{project.scope}</small>
              </span>
              <Arrow turn={-45} />
            </Link>
            <div className={s.track} aria-hidden="true">
              <span data-clock key={project.slug} onAnimationEnd={() => change(1)} />
            </div>
          </div>
          <div className={s.controls}>
            <button type="button" aria-label="Previous project" onClick={() => change(-1)}><Arrow turn={180} /></button>
            <MotionControl compact className={s.motion} />
            <button type="button" aria-label="Next project" onClick={() => change(1)}><Arrow /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
