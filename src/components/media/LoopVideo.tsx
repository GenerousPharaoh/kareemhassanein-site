'use client';

import { useEffect, useRef } from 'react';
import type { Loop } from '@/lib/media';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import styles from './LoopVideo.module.css';

type Props = {
  loop: Loop;
  className?: string;
  /** Use the still on cards where a site's opening would look like the site reloading. */
  hold?: boolean;
  priority?: boolean;
};

const START_RATIO = 0.25;
const KEEP_RATIO = 0.1;
const START_DELAY = 200;

export function LoopVideo({ loop, className, hold = false, priority = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const stillOnly = hold || loop.hold;
  const src = `${loop.src}?v=${loop.v}`;
  const poster = `${loop.poster}?v=${loop.v}`;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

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
    const canStart = () => !document.hidden && !prefersReducedMotion() && ratio >= START_RATIO;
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
        if (!video.hasAttribute('src')) video.src = src;
        void video.play().catch(() => {});
      }, START_DELAY);
    };
    // The lower pause threshold keeps playback steady at the edge of the viewport.
    const observer = new IntersectionObserver(([entry]) => {
      ratio = entry.intersectionRatio;
      sync();
    }, { threshold: [KEEP_RATIO, START_RATIO] });
    observer.observe(video);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('error', resetFrame);
    document.addEventListener('visibilitychange', sync);
    const unsubscribe = subscribeMotionPreference(sync);

    return () => {
      window.clearTimeout(startTimer);
      observer.disconnect();
      unsubscribe();
      document.removeEventListener('visibilitychange', sync);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('error', resetFrame);
      resetFrame();
      video.pause();
    };
  }, [src, stillOnly]);

  return (
    <div className={`${styles.wrap} ${className ?? ''}`} data-device={loop.device}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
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
