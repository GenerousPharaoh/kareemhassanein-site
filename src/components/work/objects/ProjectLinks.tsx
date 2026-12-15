'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import { indexStudy } from '@/components/home/studies/poses';
import styles from './ProjectLinks.module.css';

type Project = { slug: string; name: string };

// Pre-sized renders keep the exact pose and transparent edges of each
// model. Dense displays can select the original at the actual link width.
function ProjectArt({ slug }: { slug: string }) {
  const hero = indexStudy(slug);
  const src = '/objects/' + (hero ? 'hero/' : '') + slug + '.webp';
  const preview = '/objects/previews/' + slug + (hero || slug === 'techniques-combat' ? '' : '-index') + '.webp';
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} srcSet={preview + ' 320w, ' + src + (hero ? ' 1150w' : ' 750w')}
    sizes="(max-width: 819px) min(36vw, 210px), min(18vw, 300px)"
    width={750} height={600} alt="" loading="eager" decoding="async" draggable={false} />;
}

export function ProjectLinks({ projects }: { projects: Project[] }) {
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = stage.current!;
    let request: AbortController | undefined;
    const sync = () => {
      request?.abort();
      request = undefined;
      if (prefersReducedMotion() || !root.offsetWidth) return;
      request = new AbortController();
      const { signal } = request;
      void import('./motion').then(({ mount }) => {
        if (!signal.aborted) return mount(root, signal);
      }).catch(() => {
        // Browsers without WebGL, blocked assets and offline visits keep the same links.
      });
    };
    const observer = new ResizeObserver(() => {
      if (!!root.offsetWidth !== !!request && !prefersReducedMotion()) sync();
    });
    observer.observe(root);
    const off = subscribeMotionPreference(sync);
    sync();
    return () => { off(); observer.disconnect(); request?.abort(); };
  }, []);
  return (
    <nav className={styles.index} ref={stage} aria-label="Selected work">
      {projects.map(({ slug, name }) => (
        <Link className={styles.project} key={slug} href={`/work/${slug}`} prefetch={false} data-object={slug}>
          <span className={styles.study}>
            <ProjectArt slug={slug} />
          </span>
          <span className={styles.name}>
            {name}
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 16 16 4H5m11 0v11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </Link>
      ))}
    </nav>
  );
}
