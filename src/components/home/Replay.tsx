'use client';

import { useEffect, useRef } from 'react';

/** Keep the finished shot in place until the visitor asks to see it again. */
export function Replay({ name, className }: { name: string; className: string }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const target = button.current!;
    const video = target.closest('article')?.querySelector('video');
    if (!video) return;
    const sync = () => { target.hidden = !video.ended; };
    const replay = () => {
      const link = target.previousElementSibling;
      if (link instanceof HTMLElement) link.focus({ preventScroll: true });
      void video.play().catch(sync);
    };
    sync();
    video.addEventListener('ended', sync);
    video.addEventListener('playing', sync);
    target.addEventListener('click', replay);
    return () => {
      video.removeEventListener('ended', sync);
      video.removeEventListener('playing', sync);
      target.removeEventListener('click', replay);
    };
  }, []);
  return (
    <button type="button" className={className} ref={button} aria-label={`Replay ${name}`} hidden>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 4v6h6M3.4 10a9 9 0 1 1 .6 6" />
      </svg>
    </button>
  );
}
