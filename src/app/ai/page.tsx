import Link from 'next/link';
import { requireCase } from '@/components/sales/pick';
import { CaseSurface } from '@/components/work/CaseSurface';
import { folioSections } from '@/components/work/FolioStory';
import { paletteVars } from '@/lib/palette';
import { CloseBand } from '@/components/pages/CloseBand';
import { enter } from '@/components/pages/enter';
import { pageMeta } from '@/lib/meta';
import { PageHead } from '@/components/pages/PageHead';
import { Rise } from '@/components/ui/Rise';
import styles from './page.module.css';

export const metadata = pageMeta({
  title: 'How I use AI',
  description:
    'How I use AI to write code, draft content and test websites, and how I built job matching into Folio with the Claude API.',
  path: '/ai',
});

const TOOLS = ['Write code to my instructions', 'Check code for errors', 'Draft text for me to rewrite', 'Run tests and checks across a site'];

const ME = [
  'Decide what gets built, and how',
  'Review every change',
  'Test it myself, on phones and computers',
  'Decide what ships, and answer for it',
];

export default function AiPage() {
  const folio = requireCase('folio');
  return (
    <>
      <div className={`container ${styles.top}`}>
        <PageHead
          measure="wide"
          label="How I use AI"
          title={
            <>
              <span className={styles.quiet}>I use AI to build.</span>
              <br /> I decide what ships.
            </>
          }
          lede="AI tools write and check code, draft text and run tests for me. I review and test every change myself before it goes live."
        />

        <section className={styles.example} aria-labelledby="folio" style={paletteVars(folio.palette)} data-case-card>
          <Link className={styles.exampleLink} href="/work/folio" aria-labelledby="folio">
            <div className={styles.exampleTitle}>
              <h2 id="folio">{folio.name}</h2>
              <span>{folio.kindLabel}</span>
            </div>
            <div className={styles.preview} data-case-preview="folio" aria-hidden="true">
              <CaseSurface c={folio} preview />
            </div>
            <p>{folio.intro}</p>
          </Link>
          <nav className={styles.chapters} aria-labelledby="folio">
            {[{ id: '', label: 'Read the case' }, ...folioSections].map(({ id, label }) => (
              <Link key={id} href={id ? `/work/folio#${id}` : '/work/folio'}>
                {label}
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ))}
          </nav>
        </section>

        {/* The tools' rows come up, then mine */}
        <Rise as="section" items="li" className={styles.split} aria-labelledby="split-title" data-enter style={enter(3)}>
          <h2 id="split-title" className="sr-only">
            Who does what
          </h2>
          <div className={styles.panel}>
            <p className={`t-label ${styles.panelLabel}`}>The tools</p>
            <ul className={styles.list}>
              {TOOLS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className={`paper ${styles.panel} ${styles.panelMe}`} data-theme="light">
            <p className={`t-label ${styles.panelLabel}`}>
              <span className={styles.dot} aria-hidden="true" />
              Me
            </p>
            <ul className={styles.list}>
              {ME.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <p className={styles.approval}>
            You approve the design and wording before publication.{' '}
            <Link href="/services#search-and-ads">SEO and AI search services</Link>
          </p>
        </Rise>
      </div>

      <CloseBand
        title="Questions about how I work?"
        line="Ask me on the call, or write to me. I will tell you exactly what the tools do on your project."
        track="ai-close"
      />
    </>
  );
}
