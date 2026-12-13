'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Viewport } from '@/components/work/objects/viewport';
import { MotionControl } from '@/components/site/MotionControl';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useStudies } from './studies/useStudies';
import s from './Home.module.css';

const scenes = [
  { slug: 'kinetikare', name: 'KinetiKare Physiotherapy', service: 'websites.' },
  { slug: 'techniques-combat', name: 'Techniques Combat', service: 'online stores.' },
  { slug: 'tax-relief-counsel', name: 'Tax Relief Counsel', service: 'websites.' },
  { slug: 'folio', name: 'Folio', service: 'web apps.' },
  { slug: 'endorphins', name: 'Endorphins', service: 'websites.' },
  { slug: 'travel-journal', name: 'A travel journal', service: 'websites.' },
] as const;

const services = [...new Set(scenes.map(scene => scene.service))];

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
    let frame = 0;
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
      const render = () => {
        const u = active ? Number(clock?.effect?.getComputedTiming().progress ?? 0) : 0;
        view.resize(canvas.clientWidth, canvas.clientHeight);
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

// Heights of the 640px exports from scripts/objects/hero/screens.mjs.
// A clipped copy keeps the captured navigation still as the page travels.
const sheetHeight: Record<Project, number> = {
  kinetikare: 744, 'techniques-combat': 580, 'tax-relief-counsel': 720,
  folio: 400, endorphins: 769, 'travel-journal': 462,
};

function Tablet({ slug }: { slug: Project }) {
  const path = '/objects/hero/screens/' + slug;
  const page = (
    <picture>
      <img alt="" width={640} height={sheetHeight[slug]} draggable={false}
        fetchPriority={slug === 'kinetikare' ? 'high' : 'low'}
        sizes="(max-width: 760px) 68vw, min(38vw, 845px)"
        srcSet={`${path}-640.webp 640w, ${path}-1280.webp 1280w`} src={path + '-640.webp'} />
    </picture>
  );
  return (
    <div className={s.tablet}>
      <div className={s.display}>
        {page}
        {slug !== 'endorphins' && page}
      </div>
    </div>
  );
}

export function Introduction() {
  const root = useRef<HTMLElement>(null);
  const [current, select] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reading, setReading] = useState(false);
  const [direction, setDirection] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const project = scenes[current];
  const play = !reduced && visible && !reading;
  useStudies(root, project.slug, scenes[(current + 1) % scenes.length].slug, play);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const change = (step: number) => {
    if (reduced) root.current?.removeAttribute('data-keep-frame');
    setLeaving(reduced ? null : current);
    setDirection(step);
    select(i => (i + step + scenes.length) % scenes.length);
  };

  // A pause holds both the shot and its progress bar. When motion is
  // already off, a manual change should instead show a composed still.
  useEffect(() => {
    if (play) root.current?.setAttribute('data-keep-frame', '');
  }, [play]);

  // Hold the outgoing artwork at its current pose until it clears the
  // frame, even if a swipe interrupted the middle of its entrance.
  // A quick reversal can cancel the fade before transitionend fires.
  useEffect(() => {
    if (leaving === null) return;
    const release = window.setTimeout(() => setLeaving(null), 350);
    return () => window.clearTimeout(release);
  }, [leaving]);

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
      data-playing={play || undefined}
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
        {scenes.map(({ slug }, i) => (
          <div key={slug} className={s.backdrop} data-shot={slug}
            data-current={current === i || undefined} data-outgoing={leaving === i || undefined}>
            <Tablet slug={slug} />
          </div>
        ))}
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
      <div className={s.light} aria-hidden="true" />

      <div className={s.body}>
        <div className={s.copy}>
          <h1 aria-label="I design and build websites, online stores and web apps.">
            <span>I design</span>{' '}<span>and build</span>{' '}
            <span className={s.word}>
              {services.map(service => (
                <i key={service} data-active={service === project.service || undefined}>{service}</i>
              ))}
            </span>
          </h1>
          <div className={s.actions}>
            <a data-section-link href="#selected-work" data-track="hero-work">Selected work<Arrow turn={90} /></a>
            <Link href="/services" data-track="hero-services">Services<Arrow turn={-45} /></Link>
          </div>
        </div>
        <Link prefetch={false} href={`/work/${project.slug}`} aria-label={project.name}
          className={s.open} tabIndex={-1} />
        <div className={s.deck}>
          <div className={s.credit}>
            <Link prefetch={false} href={`/work/${project.slug}`}
              onFocus={event => setReading(event.currentTarget.matches(':focus-visible'))}
              onBlur={() => setReading(false)}>
              <span key={project.slug}>{project.name}</span><Arrow turn={-45} />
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
