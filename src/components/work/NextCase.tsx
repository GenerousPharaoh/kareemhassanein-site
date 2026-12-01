import Link from 'next/link';
import type { CaseStudy } from '@/content/cases';
import { CaseSurface } from './CaseSurface';
import { paletteVars } from './palette';
import styles from './NextCase.module.css';

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className={back ? styles.backArrow : undefined} aria-hidden="true">
      <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Keep the featured project and the other routes together at the end of the case. */
export function NextCase({ c, previous }: { c: CaseStudy; previous: CaseStudy }) {
  return (
    <nav className={`container ${styles.next}`} aria-label="More case studies">
      <div className={styles.routes}>
        <Link href={`/work/${previous.slug}`} className={styles.previous}>
          <Arrow back />
          <span><span className={styles.label}>Previous case</span>{previous.short}</span>
        </Link>
        <Link href="/work" className={styles.all}>All case studies<Arrow /></Link>
      </div>
      <div className={styles.feature} style={paletteVars(c.palette)} data-case-next>
        <Link href={`/work/${c.slug}`} className={styles.link} aria-label={`Next case: ${c.name}`}>
          <div className={styles.text}>
            <p className={styles.label}>Next case</p>
            <h2 className={styles.name}>{c.name}</h2>
            <p className={styles.intro}>{c.intro}</p>
            <span className={styles.go}>Read the case<Arrow /></span>
          </div>
          <div className={styles.peek} aria-hidden="true" data-case-preview={c.slug}>
            <CaseSurface c={c} preview />
          </div>
        </Link>
      </div>
    </nav>
  );
}
