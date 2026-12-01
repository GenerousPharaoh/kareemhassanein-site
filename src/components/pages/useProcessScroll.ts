'use client';

import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';

const clamp = (value: number, lower: number, upper: number) => Math.min(upper, Math.max(lower, value));

export function useProcessScroll(root: RefObject<HTMLElement | null>, onStep: (step: number) => void) {
  useEffect(() => {
    const section = root.current;
    const drawing = section?.querySelector<HTMLElement>('[data-process-drawing]');
    if (!section || !drawing) return;
    const boundaries = [...section.querySelectorAll<HTMLElement>('[data-process-step]')].slice(1);
    const shots = [...drawing.querySelectorAll<HTMLElement>('[data-process-shot]')];
    const caption = drawing.querySelector<HTMLElement>('[data-process-caption]');
    const ready = new Set([0]);

    let mounted = true;
    let inView = false;
    let readScroll = true;
    let frame = 0;
    let time = 0;
    let target = 0;
    let position: number | null = null;
    let step = 0;
    let captionIndex = 0;
    let line = 0;
    let span = 0;

    const tick = (now: number) => {
      frame = 0;
      if (readScroll) {
        target = boundaries.reduce((progress, row) => {
          const distance = line - row.getBoundingClientRect().top;
          return progress + clamp((distance + span) / (2 * span), 0, 1);
        }, 0);
        readScroll = false;
      }

      // A slow capture leaves the last decoded image under the frame until it can be revealed.
      const reduced = prefersReducedMotion();
      const requested = reduced ? Math.round(target) : target;
      const destination = ready.has(Math.ceil(requested))
        ? requested
        : Math.max(...[...ready].filter(index => index <= requested));
      const elapsed = time ? Math.min(now - time, 48) : 1000 / 60;
      const delta = position === null || reduced ? 0 : (position - destination) * Math.exp(-elapsed / 48);
      position = Math.abs(delta) < .001 ? destination : destination + delta;
      drawing.style.setProperty('--process-position', position.toFixed(4));
      const visible = Math.round(position);
      const label = shots[visible]?.dataset.caption;
      if (caption && visible !== captionIndex && ready.has(visible) && label) {
        caption.textContent = label;
        captionIndex = visible;
      }

      const active = Math.round(requested);
      if (step !== active) {
        step = active;
        onStep(active);
      }
      time = position === destination ? 0 : now;
      if (time) frame = requestAnimationFrame(tick);
    };

    const queue = () => {
      readScroll = true;
      if (inView && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      const height = innerHeight;
      const style = getComputedStyle(drawing);
      const narrow = innerWidth < 900;
      const stacked = narrow && style.position === 'sticky';
      const bottom = (parseFloat(style.top) || 0) + drawing.offsetHeight;
      line = stacked
        ? Math.min(height - 50, bottom + clamp((height - bottom) * .23, 58, 108))
        : narrow ? clamp(height * .32, 144, 205) : clamp(height * .46, 150, 350);
      span = stacked ? clamp(height * .06, 30, 52) : clamp(height * .085, 36, 72);
      queue();
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      time = 0;
      position = null;
    };

    const load = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      load.disconnect();
      shots.forEach(async (shot, i) => {
        const images = [...shot.querySelectorAll<HTMLImageElement>('img')];
        const loaded = await Promise.all(images.map(async image => {
          image.loading = 'eager';
          try {
            await image.decode();
            return true;
          } catch {
            return image.complete && image.naturalWidth > 0;
          }
        }));
        if (!mounted) return;
        if (loaded[0]) {
          if (loaded[1] === false) shot.querySelector<HTMLElement>('[data-process-phone]')?.setAttribute('hidden', '');
          shot.dataset.decoded = '';
          ready.add(i);
        }
        queue();
      });
    }, {rootMargin: '320px 0px'});
    const sight = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) measure();
      else stop();
    });
    const resize = new ResizeObserver(measure);
    const motion = subscribeMotionPreference(queue);
    const visibility = () => { if (document.hidden) stop(); else measure(); };

    load.observe(drawing);
    sight.observe(section);
    resize.observe(section);
    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', visibility);
    measure();

    return () => {
      mounted = false;
      load.disconnect();
      sight.disconnect();
      resize.disconnect();
      motion();
      stop();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [root, onStep]);
}
