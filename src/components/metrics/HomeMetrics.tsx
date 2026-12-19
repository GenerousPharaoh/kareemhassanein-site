import Link from 'next/link';
import { caseBySlug } from '@/content/cases';
import {
  ENDORPHINS_METRICS,
  KINETIKARE_METRICS,
  PHYSIOMAX_METRICS,
  type KinetikareMonthPoint,
} from '@/content/metrics';
import { paletteVars } from '@/lib/palette';
import { AdReturnChart, FirstVisits, PelvicShare } from './AdReturn';
import { monotonePath } from './CaseCharts';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import s from './HomeMetrics.module.css';

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 12h13m-5-6 6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhysiomaxSheet() {
  const palette = caseBySlug('physiomax')!.palette;
  const { eyebrow, highlights, homeFootnote } = PHYSIOMAX_METRICS;
  return (
    <div id="metrics-physiomax" className={`${s.sheet} ${s.physiomax}`} style={paletteVars(palette)}>
      <div className={s.sheetHead}>
        <p className={s.eyebrow}>{eyebrow}</p>
        <dl className={s.strip}>
          {highlights.map((item) => (
            <div key={item.label} className={s.stat}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={s.chartArea}>
        <AdReturnChart />
        <div className={s.adPair}>
          <FirstVisits />
          <PelvicShare />
        </div>
      </div>

      <div className={s.sheetFoot}>
        <span>{homeFootnote}</span>
        <Link href="/work/physiomax#case-measured" prefetch={false}>
          PhysioMax case study
          <Arrow />
        </Link>
      </div>
    </div>
  );
}

function KinetikareSheet() {
  const palette = caseBySlug('kinetikare')!.palette;
  const { eyebrow, highlights, curve } = KINETIKARE_METRICS;
  const W = 600;
  const H = 170;
  const n = curve.points.length;
  const coords = curve.points.map((pt: KinetikareMonthPoint, i: number) => ({
    x: ((i + 0.5) / n) * W,
    y: H - (pt.multiple / curve.max) * H,
    pt,
    i,
  }));
  const lineD = monotonePath(coords);
  const areaD = `${lineD} L${coords[n - 1].x.toFixed(2)},${H} L${coords[0].x.toFixed(2)},${H} Z`;

  return (
    <div id="metrics-kinetikare" className={`${s.sheet} ${s.kinetikare} ${s.scrubSheet}`} style={paletteVars(palette)}>
      <div className={s.sheetHead}>
        <p className={s.eyebrow}>{eyebrow}</p>
        <dl className={s.strip}>
          {highlights.map((item) => (
            <div key={item.label} className={s.stat}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={s.chartArea}>
        <div className={s.chartHead}>
          <span className={s.chartTitle}>{curve.title}</span>
          <div className={s.readoutSlot} aria-hidden="true">
            <span className={`${s.badge} ${s.defaultReadout}`}>{curve.defaultReadout}</span>
            {curve.points.map((pt, i) => (
              <span key={pt.month} className={`${s.badge} ${s.monthReadout}`} data-readout={i}>
                {pt.month} · {pt.multiple.toFixed(1)}x ({pt.pctChange})
              </span>
            ))}
          </div>
        </div>

        <div className={s.curveGrid}>
          <div className={s.yTicks} aria-hidden="true">
            {curve.ticks.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className={s.curveCol}>
            <div className={s.plot}>
              <div className={s.hline} style={{ bottom: '100%' }} aria-hidden="true" />
              <div className={s.hline} style={{ bottom: '66.67%' }} aria-hidden="true" />
              <div className={s.hline} style={{ bottom: '33.33%' }} aria-hidden="true" />
              <div className={s.hbase} aria-hidden="true" />

              <div className={s.flagPin} style={{ left: `${((8 + 0.5) / n) * 100}%`, bottom: '47%' }} aria-hidden="true">
                <span>Sep · Internal links (6.6x)</span>
              </div>
              <div className={s.flagPin} style={{ left: `${((9 + 0.5) / n) * 100}%`, bottom: '24%' }} aria-hidden="true">
                <span>Oct · Imaging guides (12.2x)</span>
              </div>

              <svg className={s.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="kk-home-grad-v2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--case-accent)" stopOpacity="0.34" />
                    <stop offset="70%" stopColor="var(--case-accent)" stopOpacity="0.11" />
                    <stop offset="100%" stopColor="var(--case-accent)" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={areaD} fill="url(#kk-home-grad-v2)" />
                <path
                  d={lineD}
                  fill="none"
                  stroke="var(--case-accent)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {coords.map(({ pt, i }) => {
                const leftPct = ((i + 0.5) / n) * 100;
                const bottomPct = (pt.multiple / curve.max) * 100;
                return (
                  <span key={pt.short} aria-hidden="true">
                    {i === 8 && <span className={s.flagStem} style={{ left: `${leftPct}%`, bottom: `${bottomPct}%`, height: `${47 - bottomPct}%` }} />}
                    {i === 9 && <span className={s.flagStem} style={{ left: `${leftPct}%`, bottom: `${bottomPct}%`, height: `${24 - bottomPct}%` }} />}
                    {i === 10 && (
                      <span className={`${s.ptLabel} ${s.restPeak}`} style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}>
                        56x
                      </span>
                    )}
                    {i === 11 && (
                      <span className={`${s.ptLabelEnd} ${s.restPeak}`} style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}>
                        87x
                      </span>
                    )}
                    <span
                      className={s.hoverVal}
                      data-pt-val={i}
                      data-edge={i === 0 ? 'start' : i === n - 1 ? 'end' : undefined}
                      style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}
                    >
                      {pt.multiple >= 20 ? `${Math.round(pt.multiple)}x` : `${pt.multiple.toFixed(1)}x`}
                    </span>
                    <span
                      className={i >= 8 ? s.ptActive : s.pt}
                      data-pt={i}
                      style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}
                    />
                  </span>
                );
              })}

              <div className={s.hitGrid} style={{ ['--n' as string]: n }}>
                {curve.points.map((pt, i) => (
                  <div
                    key={pt.month}
                    tabIndex={0}
                    className={s.hitCol}
                    data-hit={i}
                    aria-label={`${pt.month}: ${pt.multiple.toFixed(1)}x (${pt.pctChange}). ${pt.note}.`}
                  />
                ))}
              </div>
            </div>
            <div className={s.months} aria-hidden="true">
              {curve.points.map((pt, i) => (
                <span
                  key={pt.short}
                  data-tick={i}
                  data-mobile-keep={i === 0 || i === 3 || i === 6 || i === 9 || i === 11 ? '' : undefined}
                  data-edge={i === 0 ? 'start' : i === 11 ? 'end' : undefined}
                >
                  {pt.short}
                </span>
              ))}
            </div>
          </div>
        </div>

        <ul className={s.eraRow} aria-hidden="true">
          <li>
            <span className={s.eraSwatch} />
            <span>Q1 baseline:</span>
            <strong>1.0x</strong>
          </li>
          <li data-phase="rebuild">
            <span className={s.eraSwatch} />
            <span>Sep to Oct rebuild:</span>
            <strong>6.6x to 12.2x</strong>
          </li>
          <li data-phase="local">
            <span className={s.eraSwatch} />
            <span>Canada in Nov:</span>
            <strong>5.6x (+464%)</strong>
          </li>
        </ul>
      </div>

      <div className={s.sheetFoot}>
        <span>Google Search Console · Jan to Dec 2026 (*1 to 13 Dec)</span>
        <Link href="/work/kinetikare#case-measured" prefetch={false}>
          KinetiKare case study
          <Arrow />
        </Link>
      </div>
    </div>
  );
}

function EndorphinsSheet() {
  const palette = caseBySlug('endorphins')!.palette;
  const { eyebrow, highlights, series } = ENDORPHINS_METRICS;
  const n = series.bars.length;
  return (
    <div id="metrics-endorphins" className={`${s.sheet} ${s.endorphins} ${s.scrubSheet}`} style={paletteVars(palette)}>
      <div className={s.sheetHead}>
        <p className={s.eyebrow}>{eyebrow}</p>
        <dl className={s.strip}>
          {highlights.map((item) => (
            <div key={item.label} className={s.stat}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={s.chartArea}>
        <div className={s.chartHead}>
          <span className={s.chartTitle}>{series.title}</span>
          <div className={s.readoutSlot} aria-hidden="true">
            <span className={`${s.badge} ${s.defaultReadout}`}>Nov 2026: 3.7x (+268%)</span>
            {series.bars.map((bar, i) => (
              <span key={bar.month} className={`${s.badge} ${s.monthReadout}`} data-readout={i}>
                {bar.month} · {bar.multiple.toFixed(2)}x ({bar.pctChange})
              </span>
            ))}
          </div>
        </div>

        <div className={s.curveGrid}>
          <div className={s.yTicks} aria-hidden="true">
            {series.ticks.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          <div className={s.barsWrap}>
            <div className={s.barsBox}>
              <div className={s.hline} style={{ bottom: '100%' }} aria-hidden="true" />
              <div className={s.hline} style={{ bottom: '75%' }} aria-hidden="true" />
              <div className={s.hline} style={{ bottom: '50%' }} aria-hidden="true" />
              <div className={s.base100} style={{ bottom: `${(series.baseline / series.max) * 100}%` }} aria-hidden="true" />
              <div className={s.hbase} aria-hidden="true" />

              <div className={s.eraGuide} style={{ left: '42.86%', width: '42.86%', bottom: `${(1.91 / series.max) * 100}%` }} aria-hidden="true">
                <span>1.9x avg</span>
              </div>

              <div className={s.cols} aria-hidden="true">
                {series.bars.map((bar, i) => {
                  const pct = (bar.multiple / series.max) * 100;
                  return (
                    <div key={bar.short} className={s.colBox} data-bar={i}>
                      {i === 13 && (
                        <span className={`${s.colPeak} ${s.restPeak}`} style={{ bottom: `${pct}%` }}>
                          3.7x
                        </span>
                      )}
                      <span
                        className={s.colHoverVal}
                        data-bar-val={i}
                        data-edge={i === 0 ? 'start' : i === n - 1 ? 'end' : undefined}
                        style={{ bottom: `${pct}%` }}
                      >
                        {bar.multiple.toFixed(1)}x
                      </span>
                      <div className={s.colBar} data-phase={bar.phase} style={{ height: `${pct}%` }} />
                    </div>
                  );
                })}
              </div>

              <div className={s.hitGrid} style={{ ['--n' as string]: n }}>
                {series.bars.map((bar, i) => (
                  <div
                    key={bar.month}
                    tabIndex={0}
                    className={s.hitCol}
                    data-hit={i}
                    aria-label={`${bar.month}: ${bar.multiple.toFixed(2)}x (${bar.pctChange}). ${bar.note}.`}
                  />
                ))}
              </div>
            </div>

            <div className={s.colTicks} aria-hidden="true">
              {series.bars.map((bar, i) => (
                <span
                  key={bar.short}
                  className={s.colTick}
                  data-tick={i}
                  data-mobile-keep={i === 0 || i === 3 || i === 6 || i === 9 || i === 13 ? '' : undefined}
                  data-edge={i === 0 ? 'start' : i === 13 ? 'end' : undefined}
                >
                  {bar.short}
                </span>
              ))}
            </div>
          </div>
        </div>

        <ul className={s.eraRow} aria-hidden="true">
          {series.phases.map((p) => (
            <li key={p.label} data-phase={p.phase}>
              <span className={s.eraSwatch} />
              <span>{p.label}:</span>
              <strong>{p.stat}</strong>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.sheetFoot}>
        <span>Google Search Console · Oct 2025 to Nov 2026</span>
        <Link href="/work/endorphins#case-measured" prefetch={false}>
          Endorphins case study
          <Arrow />
        </Link>
      </div>
    </div>
  );
}

function Decisions() {
  return (
    <div className={s.stories}>
      <div data-story="physiomax">
        <p>Google Ads was counting taps for directions to PhysioMax. I switched the campaigns to bookings and calls, then matched the results with the clinic’s records.</p>
        <p className={s.secondary}>Pelvic floor therapy accounted for 12% of ad spend and 31% of new patients from ads. I gave it a larger share of the same budget.</p>
      </div>
      <div data-story="kinetikare">
        <p>What does fluid on the knee feel like? How long does it last? Search data showed that people arriving at my guide had questions the page left unanswered.</p>
        <p className={s.secondary}>I expanded the guide and built a library around the terms people found on their scans. I track readership across the library and Canadian searches separately.</p>
      </div>
      <div data-story="endorphins">
        <p>Most people finding Endorphins in search already knew its name. I rebuilt the service pages and updated the clinic’s Google Business Profile.</p>
        <p className={s.secondary}>Someone looking for a particular service can now see who offers it and when they’re available. The chart compares search clicks before and after the rebuild.</p>
      </div>
    </div>
  );
}

const tabs = [
  { id: 'physiomax', client: PHYSIOMAX_METRICS.tabClient, kind: PHYSIOMAX_METRICS.tabKind },
  { id: 'kinetikare', client: KINETIKARE_METRICS.tabClient, kind: KINETIKARE_METRICS.tabKind },
  { id: 'endorphins', client: ENDORPHINS_METRICS.tabClient, kind: ENDORPHINS_METRICS.tabKind },
] as const;

export function HomeMetrics() {
  return (
    <section className={s.section} aria-labelledby="marketing-h">
      <div className={s.copy}>
        <h2 id="marketing-h">I can manage the marketing for a site you already have.</h2>
        <Decisions />
        <div className={s.routes}>
          <Link href="/services#search-and-ads" prefetch={false}>
            Search and Google Ads
            <Arrow />
          </Link>
          <Link href="/pricing#monthly" prefetch={false}>
            Monthly plans
            <Arrow />
          </Link>
        </div>
      </div>

      <ChoiceGroup name="home-metrics-project" className={s.deck}>
        <legend className="sr-only">Search and Google Ads metrics by project</legend>
        <div className={s.tabs}>
          {tabs.map((tab, i) => (
            <label key={tab.id} className={s.tab} data-tab={tab.id}>
              <input
                type="radio"
                className="sr-only"
                name="home-metrics-project"
                value={tab.id}
                aria-controls={`metrics-${tab.id}`}
                defaultChecked={i === 0}
              />
              <span className={s.tabFace}>
                <strong className={s.tabClient}>{tab.client}</strong>
                <span className={s.tabKind}>{tab.kind}</span>
              </span>
            </label>
          ))}
        </div>

        <Decisions />
        <div className={s.panels}>
          <PhysiomaxSheet />
          <KinetikareSheet />
          <EndorphinsSheet />
        </div>
      </ChoiceGroup>
    </section>
  );
}
