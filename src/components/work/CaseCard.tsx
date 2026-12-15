import Link from 'next/link';
import type { CaseStudy } from '@/content/cases';
import { foundIn, placesOf } from '@/content/found';
import { caseCardMetric } from '@/content/metrics';
import { CasePreview } from './CasePreview';
import { coverPhone } from './cover';
import { isWindow } from './layout';
import { areaExamples } from './areaExamples';
import { folioSections } from './FolioStory';
import { paletteVars } from './palette';
import styles from './CaseCard.module.css';

/** A linked project preview with its own colours and both screen sizes. */
export function CaseCard({ c, priority = false }: { c: CaseStudy; priority?: boolean }) {
  const places = placesOf(c.slug);
  const examples = areaExamples(c);
  const metric = caseCardMetric(c.slug);

  return (
    <article className={styles.card} data-case-card style={paletteVars(c.palette)}>
      <div className={styles.head}>
        <p className={styles.kind}>{c.kindLabel}</p>
        <h3 className={styles.name}>
          <Link href={`/work/${c.slug}`} className={styles.link}>{c.name}</Link>
        </h3>
        {examples.map(({ id, line }) => (
          <p key={id} className={styles.scope} data-area={id}>{line}</p>
        ))}
        <span className={styles.arrow} aria-hidden="true">
          <svg viewBox="0 0 20 20">
            <path d="M4.5 10h10.75m-4.5-4.5 4.5 4.5-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <div className={styles.media} data-case-preview={c.slug}>
        <CasePreview cover={{ desktop: c.plate.desktop, phone: coverPhone(c) }} domain={c.domain} priority={priority}
          poster={isWindow(c.hero) ? `${c.hero.poster}?v=${c.hero.v}` : undefined}
          examples={examples.map(({ id, screens }) => ({ id, screens }))} />
      </div>
      <div className={styles.body}>
        <p className={styles.summary}>{c.intro}</p>
        <p className={styles.services}>{c.services.join('\u00a0· ')}</p>
        {c.status ? <p className={styles.status}>{c.status}</p> : null}
        {c.slug === 'folio' ? (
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
        ) : metric ? (
          <div className={`${styles.chapters} ${styles.metricRow}`}>
            <span className={styles.metricStat}>{metric.stat}</span>
            <Link href={`/work/${c.slug}#case-measured`}>
              {metric.label}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        ) : null}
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
