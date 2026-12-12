import Link from 'next/link';
import type { CaseStudy } from '@/content/cases';
import { foundIn, placesOf } from '@/content/found';
import { BrowserFrame, PhoneFrame } from '@/components/media/Frames';
import { Picture } from '@/components/media/Picture';
import { folioSections } from './FolioStory';
import { paletteVars } from './palette';
import styles from './CaseCard.module.css';

const DESKTOP_SIZES = '(min-width: 1696px) 675px, (min-width: 880px) calc(46vw - 64px), calc(92vw - 66px)';
const PHONE_SIZES = '(min-width: 1200px) 125px, (min-width: 880px) 9vw, 17vw';

/** A linked project preview with its own colours and both screen sizes. */
export function CaseCard({ c, priority = false }: { c: CaseStudy; priority?: boolean }) {
  const places = placesOf(c.slug);

  return (
    <article className={styles.card} data-case-card style={paletteVars(c.palette)}>
      <div className={styles.head}>
        <p className={styles.kind}>{c.kindLabel}</p>
        <h3 className={styles.name}>
          <Link href={`/work/${c.slug}`} className={styles.link}>{c.name}</Link>
        </h3>
        <span className={styles.arrow} aria-hidden="true">
          <svg viewBox="0 0 20 20">
            <path d="M4.5 10h10.75m-4.5-4.5 4.5 4.5-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <div className={styles.media} data-case-preview={c.slug}>
        <BrowserFrame domain={c.domain} className={styles.browser}>
          <Picture media={c.plate.desktop} sizes={DESKTOP_SIZES} priority={priority} />
        </BrowserFrame>
        <PhoneFrame className={styles.phone}>
          <Picture media={c.plate.phone} sizes={PHONE_SIZES} />
        </PhoneFrame>
      </div>
      <div className={styles.body}>
        <p className={styles.summary}>{c.intro}</p>
        <p className={styles.services}>{c.services.join('\u00a0· ')}</p>
        {c.status ? <p className={styles.status}>{c.status}</p> : null}
        {c.slug === 'folio' && (
          <div className={styles.chapters}>
            {folioSections.map(({ id, label }) => (
              <Link key={id} href={`/work/folio#${id}`}>
                {label}
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ))}
          </div>
        )}
        {places.length ? (
          <ul className={styles.found} data-found aria-label="What I found">
            {places.flatMap((place) => foundIn(c.slug, place).map((text) => (
              <li key={text} data-place={place}>{text}</li>
            )))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
