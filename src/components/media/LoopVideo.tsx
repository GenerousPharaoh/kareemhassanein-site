'use client';

import { useEffect, useRef } from 'react';
import type { Loop } from '@/lib/media';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import styles from './LoopVideo.module.css';

type Props = {
  loop: Loop;
  className?: string;
  /** Show the still and never play: for a site's opening on an index card, where it would look like the site reloading. */
  hold?: boolean;
};

/**
 * A silent loop: the poster shows first, the video loads and plays only while on screen,
 * pauses when it leaves, and follows the site's shared Motion setting. A site's opening
 * sequence (loop.once) plays once and holds its last frame.
 */
export function LoopVideo({ loop, className, hold = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let inView = false;
    let disposed = false;
    const canPlay = () => !disposed && inView && !document.hidden && !prefersReducedMotion();
    const syncPlayback = () => {
      if (canPlay()) {
        if (v.preload !== 'auto') v.preload = 'auto';
        // An opening that has played stays on its last frame when it comes back into view.
        if (v.paused && !v.ended) void v.play().then(() => { if (!canPlay()) v.pause(); }).catch(() => {});
      } else if (!v.paused) v.pause();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        syncPlayback();
      },
      { threshold: 0.25 }
    );
    io.observe(v);
    const unsubscribe = subscribeMotionPreference(syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      disposed = true;
      io.disconnect();
      unsubscribe();
      document.removeEventListener('visibilitychange', syncPlayback);
      v.pause();
    };
  }, []);

  if (hold || loop.hold) {
    return (
      <div className={`${styles.wrap} ${className ?? ''}`} data-device={loop.device}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.video} src={`${loop.poster}?v=${loop.v}`} width={loop.w} height={loop.h} alt={loop.label} loading="lazy" decoding="async" />
      </div>
    );
  }

  return (
    <div className={`${styles.wrap} ${className ?? ''}`} data-device={loop.device}>
      <video
        ref={ref}
        className={styles.video}
        src={`${loop.src}?v=${loop.v}`}
        poster={`${loop.poster}?v=${loop.v}`}
        width={loop.w}
        height={loop.h}
        muted
        loop={!loop.once}
        playsInline
        preload="none"
        aria-label={loop.label}
      />
    </div>
  );
}
