import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CaseHeader } from '@/components/work/CaseHeader';
import { Gallery } from '@/components/work/CaseMedia';
import { ResultsStage, ReviewTransform, ScopeShowcase, showcaseLoopFor } from '@/components/work/CaseMiddle';
import { projectScreens } from '@/components/work/projectScreens';
import { FolioStory, folioSections } from '@/components/work/FolioStory';
import { CloseCall } from '@/components/work/CloseCall';
import { NOTES } from '@/content/notes';
import { relatedServices } from '@/components/work/areaExamples';
import { NextCase } from '@/components/work/NextCase';
import { Pairs } from '@/components/work/Pairs';
import { Ledger } from '@/components/work/Story';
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
  const invitation = {
    store: 'Tell me what you would like customers to find or do in your store.',
    app: 'Walk me through a task you’d like to make easier. I’ll help you work out what to build first.',
    event: 'Tell me about the occasion and what your guests need to know.',
    brand: 'Show me the work or photographs you’d like to build a site around.',
    law: 'Let’s look at how new clients find you and what happens when they get in touch.',
    clinic: 'Tell me which services you want to grow and how people book them today.',
    'own-practice': 'What do your customers ask about before they decide to work with you?',
  }[c.kind];
  const reading = NOTES.filter((note) => note.cases.includes(c.slug));
  const screensLabel = c.kind === 'app' ? 'Web app' : 'Website';
  const isFolio = c.slug === 'folio';
  const hasContext = Boolean(c.context || contextNote);
  const feature = projectScreens(c);
  const showcase = showcaseLoopFor(c);
  const hasCharts = hasCaseMetrics(c.slug);
  // The gallery illustrates one item from the scope. Give it the full
  // heading there and keep the other deliverables together in the brief.
  const scope = c.shipped.filter((line) => line !== feature.title);
  const hasMeasured = Boolean(c.measured?.length || hasCharts);
  const hasReviewTransform = Boolean(c.found?.length && c.pairs.length);
  const sections = isFolio
    ? [
        ...folioSections,
        { id: 'case-shipped', label: c.shippedLabel ?? 'Project scope' },
        { id: 'case-screens', label: screensLabel },
      ]
    : hasReviewTransform
      ? [
          { id: 'case-found', label: 'Initial review' },
          { id: 'case-before-after', label: 'Before and after' },
          { id: 'case-shipped', label: c.shippedLabel ?? 'Project scope' },
          ...(hasMeasured ? [{ id: 'case-measured', label: c.resultsLabel ?? 'Results' }] : []),
          { id: 'case-screens', label: screensLabel },
        ]
      : [
          ...(hasContext ? [{ id: 'case-short', label: 'Context' }] : []),
          ...(c.found?.length ? [{ id: 'case-found', label: 'Initial review' }] : []),
          { id: 'case-shipped', label: c.shippedLabel ?? 'Project scope' },
          ...(hasMeasured ? [{ id: 'case-measured', label: c.resultsLabel ?? 'Results' }] : []),
          { id: 'case-screens', label: screensLabel },
          ...(c.pairs.length ? [{ id: 'case-before-after', label: 'Before and after' }] : []),
        ];

  return (
    <article className={styles.page} style={paletteVars(c.palette)}>
      <ArticleData section="/work" slug={c.slug} title={c.name} description={c.intro} image={caseImage(c).url} />
      <CaseHeader c={c} />
      <CaseNavigator sections={sections} />

      {isFolio ? <FolioStory /> : hasReviewTransform ? <ReviewTransform c={c} /> : null}

      {!hasReviewTransform && c.found?.length ? (
        <Ledger
          columns={[
            { id: 'case-found', label: 'Initial review', items: c.found, kind: 'numbered' },
          ]}
        />
      ) : null}

      <ScopeShowcase
        c={c}
        scope={scope}
        showcase={showcase}
        contextNote={contextNote}
        showCredit={!hasReviewTransform && !hasMeasured}
      />

      {hasMeasured ? (
        <ResultsStage c={c} hasCharts={hasCharts} showCredit={!hasReviewTransform} />
      ) : null}

      <Gallery c={c} feature={feature} title={screensLabel} excludeLoop={showcase} />

      {!hasReviewTransform ? <Pairs pairs={c.pairs} note={c.note} /> : null}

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
        body={invitation}
      />
    </article>
  );
}
