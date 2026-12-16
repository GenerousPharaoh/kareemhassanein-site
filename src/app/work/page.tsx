import { pageMeta } from '@/lib/meta';
import { CollectionData } from '@/components/site/StructuredData';
import Link from 'next/link';
import { ProjectLinks } from '@/components/work/objects/ProjectLinks';
import { CaseCard } from '@/components/work/CaseCard';
import { CloseCall } from '@/components/work/CloseCall';
import { WorkFilter } from '@/components/work/WorkFilter';
import { BEYOND_CASES, CASES, caseBySlug, PRACTICE_CASES } from '@/content/cases';
import { placesOf } from '@/content/found';
import styles from './page.module.css';

const description = 'Website design, Shopify updates, search marketing, ad tracking and interactive tools for businesses and personal projects.';

export const metadata = pageMeta({
  title: 'Web design and marketing case studies',
  path: '/work',
  description,
});

const projects = ['kinetikare', 'techniques-combat', 'tax-relief-counsel', 'folio', 'endorphins', 'travel-journal'].map((slug) => {
  const project = caseBySlug(slug)!;
  return { slug, name: project.short };
});

const PREPAINT_STAGE = `(()=>{try{const q=new URLSearchParams(location.search).get('filter')||history.state?.__khWorkFilter;if(!q||q==='all')return;const sv=['websites','search-and-ads','interactive-tools','enquiries-and-booking'],fd=['ads','booking','tracking','site','search'],sc=['clinics','stores','firms','beyond'];const g=sv.includes(q)?'services':fd.includes(q)?'findings':sc.includes(q)?'':null;if(g===null)return;const l=g==='findings'?'findings':g==='services'?'service':q==='firms'||q==='stores'?'detail':'grid';const s=document.getElementById('work-stage');if(s){s.setAttribute('data-filter',q);s.setAttribute('data-layout',l);s.setAttribute('data-prepaint','');if(g)s.setAttribute('data-group',g)}}catch{}})()`;

export default function WorkPage() {
  return (
    <>
      <CollectionData path="/work" name="Case studies" items={CASES} />
      {/* The chips need JavaScript; without it the full list shows and the chips stay out of the way. */}
      <noscript>
        <style>{'[data-work-filter]{display:none}'}</style>
      </noscript>

      <div id="work-stage" className={styles.stage} data-work-stage="" data-filter="all" data-layout="grid" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_STAGE }} />
        <div className={styles.cover} data-theme="light">
        <div className="container">
          <header className={styles.intro}>
            <h1 className={styles.title}>Case studies</h1>
            <p className={styles.lede}>
              {description}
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
      </div>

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
