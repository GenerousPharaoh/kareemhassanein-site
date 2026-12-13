'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import s from './Clinic.module.css';

const poster = '/work-media/kinetikare/hero-drift--desktop-poster.webp';

export function Clinic({ active, play, children }: { active: boolean; play: boolean; children: ReactNode }) {
  const recording = useRef<HTMLVideoElement>(null);
  const rewind = useRef(false);
  useEffect(() => {
    const video = recording.current!;
    if (!active) {
      rewind.current = true;
      return;
    }
    if (!play) return;
    // The opening detail conceals the reset on subsequent visits. A pause
    // inside this scene keeps the current frame, even with the menu open.
    if (rewind.current && video.readyState > 0) video.currentTime = 0;
    rewind.current = false;
    video.playbackRate = 1.24;
    void video.play().catch(() => {});
    return () => video.pause();
  }, [active, play]);

  return (
    <div className={s.stage} data-clinic="">
      <div className={s.machine}>
        <div className={s.shadow} />
        <div className={s.base}>
          <span className={s.front} />
          <span className={s.side} />
        </div>
        <div className={s.lid}>
          <div className={s.screen}>
            <video ref={recording} src="/work-media/kinetikare/hero-drift--desktop.mp4"
              preload="none" poster={poster} muted playsInline width="1600" height="1000" />
            <div className={s.detail}>{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
