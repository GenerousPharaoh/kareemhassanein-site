'use client';

import { useEffect, useRef } from 'react';
import type { Loop } from '@/lib/media';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { ProjectPicture } from './ProjectPicture';
import styles from './LoopVideo.module.css';

type Props = {
  loop: Loop;
  className?: string;
  /** Use the still on cards where a site's opening would look like the site reloading. */
  hold?: boolean;
  priority?: boolean;
  preview?: string;
  /** Art-directed capture, e.g. the phone version of the same feature. */
  alternate?: { media: string; loop: Loop };
};

const START_RATIO = 0.25;
const KEEP_RATIO = 0.1;
const START_DELAY = 200;

export function LoopVideo({ loop, className, hold = false, priority = false, alternate, preview }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const stillOnly = hold || loop.hold;
  const src = `${loop.src}?v=${loop.v}`;
  const poster = `${loop.poster}?v=${loop.v}`;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const query = alternate && window.matchMedia(alternate.media);
    let ratio = 0;
    let startTimer: number | undefined;
    let frame: number | undefined;
    const showFrame = () => {
      frame = undefined;
      video.dataset.frame = '';
    };
    const onPlaying = () => {
      if (frame !== undefined || video.hasAttribute('data-frame')) return;
      // Keep the still visible until the browser has a frame to paint over it.
      if (typeof video.requestVideoFrameCallback === 'function') {
        frame = video.requestVideoFrameCallback(showFrame);
      } else {
        showFrame();
      }
    };
    const resetFrame = () => {
      if (frame !== undefined) video.cancelVideoFrameCallback(frame);
      frame = undefined;
      delete video.dataset.frame;
    };
    // Keep the first frame registered with the incoming object or shared screen.
    const gallery = video.closest('[data-phone-gallery]');
    const inCaseHeader = !!video.closest('[data-case-hero]');
    const canStart = () => !document.hidden && !prefersReducedMotion() && ratio >= START_RATIO
      && !(inCaseHeader && document.documentElement.hasAttribute('data-case-transition'));
    const sync = () => {
      if (!video.paused && (document.hidden || prefersReducedMotion() || ratio < KEEP_RATIO)) video.pause();
      if (!canStart()) {
        window.clearTimeout(startTimer);
        startTimer = undefined;
        return;
      }
      if (startTimer !== undefined || !video.paused || video.ended || video.error) return;
      startTimer = window.setTimeout(() => {
        startTimer = undefined;
        if (!canStart()) return;
        if (!video.hasAttribute('src')) {
          const capture = query?.matches && alternate?.loop;
          if (capture && capture.hold) return;
          video.loop = !(capture ? capture.once : loop.once);
          video.src = capture ? `${capture.src}?v=${capture.v}` : src;
        }
        void video.play().catch(() => {});
      }, gallery ? 300 : START_DELAY);
    };
    // A passing screen should never start a decoder halfway through a
    // swipe. Once the row settles, play only the recording still in view.
    const onSwipe = () => {
      if (startTimer === undefined) return;
      window.clearTimeout(startTimer);
      startTimer = undefined;
      sync();
    };
    gallery?.addEventListener('scroll', onSwipe, { passive: true });
    // On rotation, discard the outgoing frame. The matching poster is
    // already selected by <picture>, even if playback is paused.
    const switchCapture = () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      resetFrame();
      sync();
    };
    query?.addEventListener('change', switchCapture);
    // The lower pause threshold keeps playback steady at the edge of the viewport.
    const observer = new IntersectionObserver(([entry]) => {
      ratio = entry.intersectionRatio;
      sync();
    }, { threshold: [KEEP_RATIO, START_RATIO] });
    observer.observe(video);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('error', resetFrame);
    document.addEventListener('visibilitychange', sync);
    if (inCaseHeader) window.addEventListener('route-settled', sync);
    const unsubscribe = subscribeMotionPreference(sync);

    return () => {
      window.clearTimeout(startTimer);
      observer.disconnect();
      gallery?.removeEventListener('scroll', onSwipe);
      query?.removeEventListener('change', switchCapture);
      unsubscribe();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('route-settled', sync);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('error', resetFrame);
      resetFrame();
      video.pause();
    };
  }, [src, stillOnly, alternate, loop.once]);

  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={styles.poster}
      src={poster}
      width={loop.w}
      height={loop.h}
      alt={loop.label}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
    />
  );

  return (
    <div className={`${styles.wrap} ${className ?? ''}`} data-device={loop.device}>
      {alternate ? (
        <picture>
          <source media={alternate.media} width={alternate.loop.w} height={alternate.loop.h}
            srcSet={`${alternate.loop.poster}?v=${alternate.loop.v}`} />
          {image}
        </picture>
      ) : preview ? <ProjectPicture preview={preview}>{image}</ProjectPicture> : image}
      {!stillOnly && (
        <video
          key={src}
          ref={ref}
          className={styles.video}
          width={loop.w}
          height={loop.h}
          muted
          loop={!loop.once}
          playsInline
          preload="none"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
