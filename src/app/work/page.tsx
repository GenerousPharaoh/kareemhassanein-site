import type { Metadata } from 'next';
import Link from 'next/link';
import { ProjectLinks } from '@/components/work/objects/ProjectLinks';
import { CaseCard } from '@/components/work/CaseCard';
import { CloseCall } from '@/components/work/CloseCall';
import { WorkFilter } from '@/components/work/WorkFilter';
import { BEYOND_CASES, caseBySlug, PRACTICE_CASES } from '@/content/cases';
import { placesOf } from '@/content/found';
import { SITE } from '@/content/site';
import styles from './page.module.css';

const description =
  'Website design, online stores, booking and digital tools for businesses and personal projects.';

const ogImage = PRACTICE_CASES[0].plate.desktop;

export const metadata: Metadata = {
  title: 'Case studies',
  description,
  alternates: { canonical: '/work' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'en_CA',
    url: '/work',
    title: `Case studies · ${SITE.name}`,
    description,
    images: [{ url: `${ogImage.src}-1600.webp`, width: 1600, height: Math.round((1600 * ogImage.h) / ogImage.w), alt: ogImage.alt }],
  },
};

const projects = ['techniques-combat', 'tax-relief-counsel', 'endorphins', 'kinetikare', 'folio', 'travel-journal'].map((slug) => {
  const project = caseBySlug(slug)!;
  return { slug, name: slug === 'techniques-combat' ? project.name : project.short };
});

export default function WorkPage() {
  return (
    <>
      {/* The chips need JavaScript; without it the full list shows and the chips stay out of the way. */}
      <noscript>
        <style>{'[data-work-filter]{display:none}'}</style>
      </noscript>

      <div className={styles.cover} data-theme="light">
        <div className="container">
          <header className={styles.intro}>
            <h1 className={styles.title}>Case studies</h1>
            <p className={styles.lede}>
              Websites, online stores and digital tools for businesses and personal projects.
            </p>
          </header>
          <ProjectLinks projects={projects} />
        </div>
      </div>

      <WorkFilter>
        <section className={`container ${styles.group}`} data-group="practices" aria-labelledby="work-practices">
          <h2 id="work-practices" className={styles.groupTitle}>
            Businesses
          </h2>
          <ul className={`${styles.projects} ${styles.businessProjects}`}>
            {PRACTICE_CASES.map((c) => (
              <li key={c.slug} className={styles.item} data-sectors={c.sectors.join(' ')} data-places={placesOf(c.slug).join(' ')}>
                <CaseCard c={c} priority={false} />
              </li>
            ))}
          </ul>
        </section>

        <section className={`container ${styles.group} ${styles.beyond}`} data-group="beyond" aria-labelledby="work-beyond">
          <div className={styles.groupHead}>
            <h2 id="work-beyond" className={styles.groupTitle}>
              Personal projects
            </h2>
            <p className={styles.groupLine} data-group-line>A job search app, a travel journal and a wedding.</p>
          </div>
          <ul className={styles.projects}>
            {BEYOND_CASES.map((c) => (
              <li key={c.slug} className={styles.item} data-sectors={c.sectors.join(' ')} data-places={placesOf(c.slug).join(' ')}>
                <CaseCard c={c} />
              </li>
            ))}
          </ul>
        </section>
      </WorkFilter>

      <CloseCall
        track="work"
        title="Not sure where to start?"
        body={
          <>
            Paste your address for a <Link href="/look">first look</Link>, or book a short call and tell me what is not working.
          </>
        }
      />
    </>
  );
}
