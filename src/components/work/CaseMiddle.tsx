import type { CSSProperties } from 'react';
import type { CaseStudy, Pair } from '@/content/cases';
import { BeforeAfter } from '@/components/media/BeforeAfter';
import { BrowserFrame, ScreenFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { CaseMetrics } from '@/components/metrics/CaseCharts';
import type { Loop } from '@/lib/media';
import { heroInHeader } from './CaseHeader';
import { isWindow, ratio } from './layout';
import { toneOf } from './palette';
import { screenNote } from './projectScreens';
import { Credit, MeasuredList, NumberedList, ShippedList } from './Story';
import styles from './CaseMiddle.module.css';

/** Pick a distinct non-header desktop recording for the scope showcase. */
export function showcaseLoopFor(c: CaseStudy): Loop | undefined {
  if (!heroInHeader(c)) return c.hero;
  if (c.slug === 'travel-journal') return undefined;
  if (c.slug === 'tax-relief-counsel') {
    return c.loops.find((l) => l.src.endsWith('/map--desktop.mp4')) ?? c.loops.find((l) => l.device === 'desktop');
  }
  if (c.slug === 'kinetikare') {
    return c.loops.find((l) => l.src.endsWith('/quiz--desktop.mp4')) ?? c.loops.find((l) => l.device === 'desktop');
  }
  return c.loops.find((l) => l.device === 'desktop');
}

/**
 * Pair a phone comparison beside its matching desktop page, and give standalone
 * desktop comparisons the full width of the right-hand stage so details read clearly.
 */
function reviewPairRows(pairs: Pair[]): Pair[][] {
  const desk = pairs.filter((p) => p.after.device === 'desktop');
  const phone = pairs.filter((p) => p.after.device === 'phone');
  const rows: Pair[][] = [];
  const used = new Set<Pair>();
  const page = (p: Pair) => p.after.src.replace(/--(desktop|phone)(-ba)?$/, '');

  for (const ph of phone) {
    const match = desk.find((d) => !used.has(d) && page(d) === page(ph)) ?? desk.find((d) => !used.has(d));
    if (match) used.add(match);
    rows.push(match ? [match, ph] : [ph]);
  }
  for (const d of desk) {
    if (!used.has(d)) rows.push([d]);
  }
  const first = (row: Pair[]) => Math.min(...row.map((p) => pairs.indexOf(p)));
  return rows.sort((a, b) => first(a) - first(b));
}

function stagePairSizes(device: 'desktop' | 'phone', share: number, solo: boolean): string {
  if (device === 'phone') {
    const stacked = '(min-width: 380px) 326px, calc(100vw - 54px)';
    if (solo) return stacked;
    const px = Math.min(326, Math.round(share * 760)) - 14;
    return `(min-width: 1280px) ${Math.max(150, px)}px, (min-width: 960px) calc(${Math.round(share * 60)}vw - 14px), (min-width: 700px) calc(${Math.round(share * 94)}vw - 14px), ${stacked}`;
  }
  const widePx = Math.round(share * 760);
  const midVw = Math.max(1, Math.round(share * 61));
  const tabletVw = Math.max(1, Math.round(share * 94));
  return `(min-width: 1280px) ${widePx}px, (min-width: 960px) ${midVw}vw, (min-width: 700px) ${tabletVw}vw, calc(100vw - 40px)`;
}

/** Initial review findings anchored directly beside the before-and-after comparisons they explain. */
export function ReviewTransform({ c }: { c: CaseStudy }) {
  if (!c.found?.length || !c.pairs.length) return null;
  const rows = reviewPairRows(c.pairs);

  return (
    <div className={`container ${styles.reviewBand}`}>
      <section className={styles.reviewBrief} aria-labelledby="case-found">
        <h2 id="case-found" className={styles.sectionTitle}>
          Initial review
        </h2>
        {c.context ? (
          <p id="case-short" className={styles.context}>
            {c.context}
          </p>
        ) : null}
        <NumberedList items={c.found} />
        {c.credit ? <Credit>{c.credit}</Credit> : null}
      </section>

      <section className={styles.transformStage} aria-labelledby="case-before-after">
        <div className={styles.stageHead}>
          <h2 id="case-before-after" className={styles.stageTitle}>
            Before and after
          </h2>
          {c.note ? <p className={styles.stageNote}>{c.note}</p> : null}
        </div>
        <div className={styles.pairRows}>
          {rows.map((row) => {
            const total = row.reduce((sum, p) => sum + ratio(p.after), 0);
            return (
              <div
                key={row.map((p) => p.after.src).join()}
                className={styles.pairRow}
                data-solo={row.length === 1 || undefined}
                style={{ ['--rt' as string]: total, ['--n' as string]: row.length } as CSSProperties}
              >
                {row.map((p) => (
                  <div
                    key={p.after.src}
                    className={styles.pairCell}
                    data-device={p.after.device}
                    style={{ ['--r' as string]: ratio(p.after) } as CSSProperties}
                  >
                    <BeforeAfter
                      before={p.before}
                      after={p.after}
                      label={p.label}
                      sizes={stagePairSizes(p.after.device, ratio(p.after) / total, row.length === 1)}
                    />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** Project scope deliverables paired on the client's ground with a live feature recording. */
export function ScopeShowcase({
  c,
  scope,
  showcase,
  showCredit = false,
  contextNote,
}: {
  c: CaseStudy;
  scope: string[];
  showcase?: Loop;
  showCredit?: boolean;
  contextNote?: string;
}) {
  const tone = toneOf(c.palette);
  const caption = showcase ? screenNote(c, showcase) : undefined;
  const showInlineContext = !c.found?.length && c.slug !== 'folio' && Boolean(c.context || contextNote);

  return (
    <section
      className={styles.scopeBand}
      data-tone={tone}
      data-theme={tone}
      aria-labelledby="case-shipped"
    >
      <div className={`container ${styles.scopeGrid}`} data-single={!showcase || undefined}>
        <div className={styles.scopeBrief}>
          <h2 id="case-shipped" className={styles.scopeTitle}>
            {c.shippedLabel ?? 'Project scope'}
          </h2>
          {showInlineContext ? (
            <div id="case-short" className={styles.scopeContext}>
              {c.context ? <p>{c.context}</p> : null}
              {contextNote ? <p className={styles.scopeAside}>{contextNote}</p> : null}
            </div>
          ) : null}
          <div className={styles.scopeList}>
            <ShippedList items={scope} />
          </div>
          {showCredit && c.credit ? (
            <p className={styles.scopeCredit}>
              <span className={styles.scopeCreditLabel}>Credit</span>
              <span>{c.credit}</span>
            </p>
          ) : null}
        </div>

        {showcase ? (
          <figure className={styles.showcaseFigure} style={{ ['--r' as string]: ratio(showcase) } as CSSProperties}>
            {isWindow(showcase) ? (
              <BrowserFrame domain={c.domain} className={styles.showcaseFrame}>
                <LoopVideo loop={showcase} />
              </BrowserFrame>
            ) : (
              <ScreenFrame className={styles.showcaseFrame}>
                <LoopVideo loop={showcase} />
              </ScreenFrame>
            )}
            {caption ? <figcaption className={styles.showcaseCaption}>{caption}</figcaption> : null}
          </figure>
        ) : null}
      </div>
    </section>
  );
}

/** Full-width results composition so multi-panel charts and measured facts use the whole container. */
export function ResultsStage({
  c,
  hasCharts,
  showCredit = false,
}: {
  c: CaseStudy;
  hasCharts: boolean;
  showCredit?: boolean;
}) {
  const compactSplit = !hasCharts || c.slug === 'techniques-combat';

  if (compactSplit) {
    return (
      <section className={`container ${styles.resultsSplit}`} aria-labelledby="case-measured">
        <div className={styles.resultsSplitLeft}>
          <h2 id="case-measured" className={styles.sectionTitle}>
            Results
          </h2>
          {hasCharts && c.measured?.length ? <MeasuredList items={c.measured} /> : null}
          {showCredit && c.credit ? <Credit>{c.credit}</Credit> : null}
        </div>
        <div className={styles.resultsSplitRight}>
          {!hasCharts && c.measured?.length ? <MeasuredList items={c.measured} /> : null}
          {hasCharts ? <CaseMetrics slug={c.slug} /> : null}
        </div>
      </section>
    );
  }

  return (
    <section className={`container ${styles.resultsWide}`} aria-labelledby="case-measured">
      <div className={styles.resultsHead}>
        <h2 id="case-measured" className={styles.sectionTitle}>
          Results
        </h2>
        {c.measured?.length ? (
          <ul className={styles.inlineFacts}>
            {c.measured.map((m) => (
              <li key={m.fact}>
                <strong>{m.fact}</strong>
                {m.how ? <span>{m.how}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <CaseMetrics slug={c.slug} />
      {showCredit && c.credit ? <Credit>{c.credit}</Credit> : null}
    </section>
  );
}
