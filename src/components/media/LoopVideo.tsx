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
const SWITCH_MARGIN = 0.14;
const START_DELAY = 200;
const RATIO_THRESHOLDS = [0, KEEP_RATIO, START_RATIO, 0.4, 0.55, 0.7, 0.85, 1];

type Entry = {
  el: HTMLVideoElement;
  ratio: number;
  eligible: () => boolean;
  isPlaying: () => boolean;
  pause: () => void;
  schedulePlay: () => void;
};

const entries = new Set<Entry>();

function centerDistance(el: HTMLElement): number {
  const r = el.getBoundingClientRect();
  return Math.abs((r.top + r.bottom) / 2 - window.innerHeight / 2);
}

/** Allow only the single most visible LoopVideo to decode at a time, with hysteresis to prevent restarts. */
function coordinateVideos() {
  let current: Entry | null = null;
  let best: Entry | null = null;

  for (const entry of entries) {
    if (!entry.eligible()) {
      entry.pause();
      continue;
    }
    if (entry.isPlaying() && entry.ratio >= KEEP_RATIO) {
      if (!current || entry.ratio > current.ratio) current = entry;
    }
    if (entry.ratio >= START_RATIO) {
      if (
        !best ||
        entry.ratio > best.ratio + 0.02 ||
        (Math.abs(entry.ratio - best.ratio) <= 0.02 && centerDistance(entry.el) < centerDistance(best.el))
      ) {
        best = entry;
      }
    }
  }

  let winner: Entry | null = best;
  if (current) {
    if (!best || best === current) {
      winner = current;
    } else if (
      current.ratio >= START_RATIO &&
      best.ratio < current.ratio + SWITCH_MARGIN &&
      !(current.ratio >= 0.98 && best.ratio >= 0.98 && centerDistance(best.el) + 60 < centerDistance(current.el))
    ) {
      winner = current;
    }
  }

  for (const entry of entries) {
    if (entry === winner) entry.schedulePlay();
    else entry.pause();
  }
}

export function LoopVideo({ loop, className, hold = false, priority = false, alternate, preview }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const stillOnly = hold || loop.hold;
  const src = `${loop.src}?v=${loop.v}`;
  const poster = `${loop.poster}?v=${loop.v}`;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const query = alternate && window.matchMedia(alternate.media);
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

    const entry: Entry = {
      el: video,
      ratio: 0,
      eligible: () =>
        !document.hidden &&
        !prefersReducedMotion() &&
        !video.ended &&
        !video.error &&
        !(query?.matches && alternate?.loop?.hold) &&
        !(inCaseHeader && document.documentElement.hasAttribute('data-case-transition')),
      isPlaying: () => !video.paused && !video.ended,
      pause: () => {
        if (startTimer !== undefined) {
          window.clearTimeout(startTimer);
          startTimer = undefined;
        }
        if (!video.paused) video.pause();
      },
      schedulePlay: () => {
        if (!entry.eligible() || entry.ratio < KEEP_RATIO) return;
        if (startTimer !== undefined || !video.paused || video.ended || video.error) return;
        startTimer = window.setTimeout(() => {
          startTimer = undefined;
          if (!entry.eligible() || entry.ratio < KEEP_RATIO) return;
          if (!video.hasAttribute('src')) {
            const capture = query?.matches && alternate?.loop;
            if (capture && capture.hold) return;
            video.loop = !(capture ? capture.once : loop.once);
            video.src = capture ? `${capture.src}?v=${capture.v}` : src;
          }
          void video.play().catch(() => {});
        }, gallery ? 300 : START_DELAY);
      },
    };
    entries.add(entry);

    // A passing screen should never start a decoder halfway through a
    // swipe. Once the row settles, play only the recording still in view.
    const onSwipe = () => {
      if (startTimer === undefined) return;
      window.clearTimeout(startTimer);
      startTimer = undefined;
      coordinateVideos();
    };
    gallery?.addEventListener('scroll', onSwipe, { passive: true });
    // On rotation, discard the outgoing frame. The matching poster is
    // already selected by <picture>, even if playback is paused.
    const switchCapture = () => {
      entry.pause();
      video.removeAttribute('src');
      video.load();
      resetFrame();
      coordinateVideos();
    };
    query?.addEventListener('change', switchCapture);
    const observer = new IntersectionObserver(
      ([io]) => {
        entry.ratio = io.intersectionRatio;
        coordinateVideos();
      },
      { threshold: RATIO_THRESHOLDS },
    );
    observer.observe(video);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('ended', coordinateVideos);
    video.addEventListener('error', resetFrame);
    document.addEventListener('visibilitychange', coordinateVideos);
    if (inCaseHeader) window.addEventListener('route-settled', coordinateVideos);
    const unsubscribe = subscribeMotionPreference(coordinateVideos);

    return () => {
      entry.pause();
      entries.delete(entry);
      observer.disconnect();
      gallery?.removeEventListener('scroll', onSwipe);
      query?.removeEventListener('change', switchCapture);
      unsubscribe();
      document.removeEventListener('visibilitychange', coordinateVideos);
      window.removeEventListener('route-settled', coordinateVideos);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('ended', coordinateVideos);
      video.removeEventListener('error', resetFrame);
      resetFrame();
      coordinateVideos();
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
