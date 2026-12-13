import Link from 'next/link';
import { Mark } from './Mark';
import { CopyEmail } from '@/components/ui/CopyEmail';
import { FEATURED, MORE, PRIMARY, SITE } from '@/content/site';
import styles from './Footer.module.css';
import { MotionControl } from './MotionControl';

export function Footer() {
  return (
    <footer className={styles.footer} data-theme="light">
      <div className={`paper ${styles.sheet}`}>
      <div className={styles.top}>
        <div className={styles.contact}>
          <Link href="/" className={styles.identity}>
            <Mark><span className={styles.location}>{SITE.location}</span></Mark>
          </Link>
          <h2 className={styles.title}><a href={`mailto:${SITE.email}`}>Write to me<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 32 32 8M8 8h24v24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></a></h2>
          <CopyEmail className={styles.email} />
          <p className={styles.reply}>{SITE.reply}.</p>
          <Link className={styles.book} href={SITE.bookingHref}>Book a call
            <svg viewBox="0 0 18 18" width="17" height="17" aria-hidden="true">
              <path d="M3 15 15 3M4 3h11v11" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </Link>
        </div>
        <div className={styles.directory}>
          <nav className={styles.nav} aria-label="Footer: explore">
            <p className={styles.label}>Explore</p>
            {PRIMARY.map(({ href, label }) => (
              <Link key={href} href={href} className={styles.link}>{label}</Link>
            ))}
          </nav>
          <nav className={styles.nav} aria-label="Footer: selected work">
            <p className={styles.label}>Selected work</p>
            {FEATURED.map(({ slug, name }) => (
              <Link key={slug} href={`/work/${slug}`} prefetch={false} className={styles.link}>{name}</Link>
            ))}
          </nav>
          <nav className={styles.more} aria-label="Footer: more">
            {MORE.map(({ href, label }) => (
              <Link key={href} href={href} className={styles.link}>{label}</Link>
            ))}
          </nav>
        </div>
      </div>
      <div className={styles.base}>
        <p>© {new Date().getFullYear()} {SITE.name}</p>
        <nav className={styles.utilities} aria-label="Footer: other links">
          <Link href="/privacy">Privacy</Link>
          <a href={SITE.linkedin} rel="noopener">LinkedIn<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg></a>
          <a href="#top" className={styles.back}>Back to top<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3 8l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg></a>
          <MotionControl />
        </nav>
      </div>
      </div>
    </footer>
  );
}
