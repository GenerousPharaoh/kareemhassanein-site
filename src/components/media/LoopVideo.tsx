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
/** Nearly whole on screen: two such recordings sit side by side, and both may play. */
const WHOLE_RATIO = 0.8;
/** A playing recording keeps its turn until this much more of another one is showing. */
const SWITCH_MARGIN = 0.14;
const MOST = 2;
const START_DELAY = 200;
const RATIO_THRESHOLDS = [0, KEEP_RATIO, START_RATIO, 0.4, 0.55, 0.7, WHOLE_RATIO, 0.9, 1];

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

/**
 * Decide which recordings play. The one showing most plays, and a second joins it only when both are
 * nearly whole on screen, as in a row of two. A neighbour scrolling past would otherwise cost the one
 * being watched its frames. Pausing keeps the position, so nothing starts over.
 */
function coordinateVideos() {
  const ready: Entry[] = [];
  for (const entry of entries) {
    if (entry.eligible() && entry.ratio >= (entry.isPlaying() ? KEEP_RATIO : START_RATIO)) ready.push(entry);
  }
  const score = new Map(ready.map((entry) => [entry, entry.ratio + (entry.isPlaying() ? SWITCH_MARGIN : 0)]));
  const distance = new Map(ready.map((entry) => [entry, centerDistance(entry.el)]));
  ready.sort((a, b) => {
    const whole = Number(b.ratio >= WHOLE_RATIO) - Number(a.ratio >= WHOLE_RATIO);
    if (whole) return whole;
    if (a.ratio >= WHOLE_RATIO) return distance.get(a)! - distance.get(b)!;
    return score.get(b)! - score.get(a)!;
  });
  const chosen = new Set(ready.filter((entry, i) => i === 0 || (i < MOST && entry.ratio >= WHOLE_RATIO)));
  for (const entry of entries) {
    if (chosen.has(entry)) entry.schedulePlay();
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
