import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CaseHeader, heroInHeader } from '@/components/work/CaseHeader';
import { Gallery, HeroLoop } from '@/components/work/CaseMedia';
import { projectScreens } from '@/components/work/projectScreens';
import { FolioStory, folioSections } from '@/components/work/FolioStory';
import { CloseCall } from '@/components/work/CloseCall';
import { NOTES } from '@/content/notes';
import { relatedServices } from '@/components/work/areaExamples';
import { NextCase } from '@/components/work/NextCase';
import { Pairs } from '@/components/work/Pairs';
import { Credit, Ledger, MeasuredList, StoryBlock } from '@/components/work/Story';
import { CaseMetrics } from '@/components/metrics/CaseCharts';
import { paletteVars } from '@/components/work/palette';
import { CASES, caseBySlug } from '@/content/cases';
import { hasCaseMetrics } from '@/content/metrics';
import { pageMeta } from '@/lib/meta';
import { ArticleData } from '@/components/site/StructuredData';
import styles from './page.module.css';
import { CaseNavigator } from '@/components/work/CaseNavigator';

export function generateStaticParams() {
  return CASES.map((c) => ({ slug: c.slug }));
}

export const dynamicParams = false;

function caseImage(c: (typeof CASES)[number]) {
  const { widths, src, w, h, alt } = c.plate.desktop;
  const width = Math.max(...widths.filter((n) => n <= 1600));
  return { url: `${src}-${width}.webp`, width, height: Math.round((width * h) / w), alt };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = caseBySlug((await params).slug);
  if (!c) return {};
  return pageMeta({
    title: c.searchTitle,
    description: c.status ? `${c.intro} ${c.status}.` : c.intro,
    path: `/work/${c.slug}`,
    type: 'article',
    image: caseImage(c),
  });
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = caseBySlug(slug);
  if (!c) notFound();
  const index = CASES.indexOf(c);
  const next = CASES[(index + 1) % CASES.length];
  const previous = CASES[(index + CASES.length - 1) % CASES.length];
  const contextNote = c.note && !c.pairs.length ? c.note : undefined;
  const services = relatedServices(c);
  const reading = NOTES.filter((note) => note.cases.includes(c.slug));
  const screensLabel = c.kind === 'app' ? 'Web app' : 'Website';
  const isFolio = c.slug === 'folio';
  const hasContext = Boolean(c.context || contextNote);
  const feature = projectScreens(c);
  // The gallery illustrates one item from the scope. Give it the full
  // heading there and keep the other deliverables together in the brief.
  const scope = c.shipped.filter((line) => line !== feature.title);
  const hasMeasured = Boolean(c.measured?.length || hasCaseMetrics(c.slug));
  const sections = [
    ...(isFolio ? folioSections : hasContext ? [{ id: 'case-short', label: 'Context' }] : []),
    ...(c.found?.length ? [{ id: 'case-found', label: 'Initial review' }] : []),
    { id: 'case-shipped', label: c.shippedLabel ?? 'Project scope' },
    ...(hasMeasured ? [{ id: 'case-measured', label: 'Results' }] : []),
    { id: 'case-screens', label: screensLabel },
    ...(c.pairs.length ? [{ id: 'case-before-after', label: 'Before and after' }] : []),
  ];

  return (
    <article className={styles.page} style={paletteVars(c.palette)}>
      <ArticleData section="/work" slug={c.slug} title={c.name} description={c.intro} image={caseImage(c).url} />
      <CaseHeader c={c} />
      <CaseNavigator sections={sections} />

      {isFolio ? <FolioStory /> : hasContext ? (
        <div className={`container ${styles.story} ${styles.first}`}>
          <StoryBlock id="case-short" label="Project context">
            {c.context ? <p className={styles.summary}>{c.context}</p> : null}
            {contextNote ? <p className={styles.aside}>{contextNote}</p> : null}
          </StoryBlock>
        </div>
      ) : null}

      <Ledger
        columns={[
          ...(c.found?.length ? [{ id: 'case-found', label: 'Initial review', items: c.found, kind: 'numbered' as const }] : []),
          { id: 'case-shipped', label: c.shippedLabel ?? 'Project scope', items: scope, kind: 'shipped' },
        ]}
      />

      {hasMeasured || c.credit ? (
        <div className={`container ${styles.story} ${styles.after}`}>
          {hasMeasured ? (
            <StoryBlock id="case-measured" label="Results">
              {c.measured?.length ? <MeasuredList items={c.measured} /> : null}
              <CaseMetrics slug={c.slug} />
              {c.credit ? <Credit>{c.credit}</Credit> : null}
            </StoryBlock>
          ) : c.credit ? (
            <StoryBlock id="case-credit" label="Credit">
              <p className={styles.summary}>{c.credit}</p>
            </StoryBlock>
          ) : null}
        </div>
      ) : null}

      {heroInHeader(c) ? null : <HeroLoop c={c} />}

      <Gallery c={c} feature={feature} title={screensLabel} />

      <Pairs pairs={c.pairs} note={c.note} />

      <nav className={`container ${styles.related}`} aria-label="Related services and reading">
        <h2>Related services</h2>
        <div className={styles.links}>
          {services.map(({ id, label }) => <Link key={id} href={`/services#${id}`}>{label}</Link>)}
          <Link href="/pricing">Pricing</Link>
        </div>
        {reading.map((note) => (
          <Link key={note.slug} className={styles.read} href={`/notes/${note.slug}`}>
            {note.searchTitle ?? note.title}
            <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 8h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        ))}
      </nav>
      <NextCase c={next} previous={previous} />

      <CloseCall
        track="case"
        title="Discuss your project."
        body={
          <>
            A <span style={{ whiteSpace: 'nowrap' }}>20-minute</span> call about your website, booking or online marketing.
          </>
        }
      />
    </article>
  );
}
