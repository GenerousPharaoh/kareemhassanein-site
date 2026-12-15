'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Let the browser paint a small copy of distant work. Switch to the
 * responsive sources before it enters the viewport, or as soon as the
 * visitor chooses Selected work. Without JS the original sources win. */
export function ProjectPicture({ preview, children }: { preview: string; children: ReactNode }) {
  const picture = useRef<HTMLPictureElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const photo = picture.current!.querySelector('img')!;
    const link = document.querySelector('a[href="#selected-work"]');
    const load = () => {
      setNear(true);
      cleanup();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) load();
    }, { rootMargin: '260px 0px' });
    function cleanup() {
      observer.disconnect();
      link?.removeEventListener('click', load);
    }
    observer.observe(photo);
    link?.addEventListener('click', load);
    return cleanup;
  }, []);
  return (
    <picture ref={picture}>
      {!near && <source media="(scripting: enabled)" srcSet={preview} />}
      {children}
    </picture>
  );
}
