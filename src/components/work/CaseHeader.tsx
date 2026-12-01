import Link from 'next/link';
import { preload } from 'react-dom';
import type { CaseStudy } from '@/content/cases';
import { isWindow } from './layout';
import { toneOf } from './palette';
import styles from './CaseHeader.module.css';
import { CaseSurface } from './CaseSurface';

/** Whether the case's best moment is a whole-window loop, which then plays in the header itself. */
export const heroInHeader = (c: CaseStudy) => isWindow(c.hero);

export function CaseHeader({ c }: { c: CaseStudy }) {
  const live = heroInHeader(c);
  const tone = toneOf(c.palette);
  // Start fetching the first frame before the browser lays out the case.
  if (live) preload(`${c.hero.poster}?v=${c.hero.v}`, { as: 'image', fetchPriority: 'high' });

  return (
    <header className={styles.header} data-tone={tone} data-theme={tone}>
      <div className="container">
        <div className={styles.strap}>
          <Link href="/work" className={styles.back}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13 8H3.5M7.5 4l-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Case studies
          </Link>
          <p className={styles.kind}>{c.kindLabel}</p>
        </div>
        <div className={styles.masthead}>
          <h1 className={styles.name}>{c.name}</h1>
          <p className={styles.intro}>{c.intro}</p>
        </div>
        <div data-case-hero data-case-preview={c.slug}>
          <CaseSurface c={c} />
        </div>
        <div className={styles.meta}>
          <p className={styles.metaLabel} id={`${c.slug}-services`}>Services</p>
          <ul className={styles.tags} aria-labelledby={`${c.slug}-services`}>
            {c.services.map((service) => <li key={service}>{service}</li>)}
          </ul>
          {c.status ? <p className={styles.status}>{c.status}</p> : null}
        </div>
      </div>
    </header>
  );
}
