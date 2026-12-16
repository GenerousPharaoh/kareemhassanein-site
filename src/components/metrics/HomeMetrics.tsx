import Link from 'next/link';
import { caseBySlug } from '@/content/cases';
import {
  ENDORPHINS_METRICS,
  KINETIKARE_METRICS,
  PHYSIOMAX_METRICS,
  type KinetikareMonthPoint,
} from '@/content/metrics';
import { paletteVars } from '@/lib/palette';
import { monotonePath } from './CaseCharts';
import { MetricsDeck } from './MetricsDeck';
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

function SmallArrow() {
  return (
    <svg className={s.smallArrow} viewBox="0 0 14 14" aria-hidden="true">
      <path
        d="M2.5 7h8.5M7.5 3.5 11 7l-3.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhysiomaxSheet() {
  const palette = caseBySlug('physiomax')!.palette;
  const { eyebrow, highlights, leaks } = PHYSIOMAX_METRICS;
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
        <div className={s.goalCompare}>
          <div className={s.goalTitleRow}>
            <span className={s.chartTitle}>What Google Ads optimised for</span>
            <span className={s.goalShiftLabel}>0% to 100% bookings &amp; calls</span>
          </div>
          <div className={s.goalPairGrid}>
            <div className={s.goalMini}>
              <span className={s.goalTag}>Before (Jul to Sep)</span>
              <div className={s.segBar} role="img" aria-label="Before: 97.5% map-direction taps, 2.5% calls">
                <div className={s.segWaste} style={{ width: '97.5%' }}>
                  <span>97.5% map-direction taps</span>
                </div>
                <div className={s.segDark} style={{ width: '2.5%' }} />
              </div>
            </div>
            <div className={s.goalMini}>
              <span className={s.goalTagAccent}>After (Oct to Dec)</span>
              <div className={s.segBar} role="img" aria-label="After: 72% Jane bookings, 28% phone calls">
                <div className={s.segAccent} style={{ width: '72%' }}>
                  <span>72% Jane bookings</span>
                </div>
                <div className={s.segDark} style={{ width: '28%' }}>
                  <span>28% calls</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={s.leaksBlock}>
          <div className={s.chartHead}>
            <span className={s.chartTitle}>{leaks.title}</span>
            <span className={s.legend} aria-hidden="true">
              <span className={s.keyBefore}>Eliminated waste</span>
              <span className={s.keyAfter}>Remaining</span>
            </span>
          </div>
          <ul className={s.leaks}>
            {leaks.items.map((item) => {
              const beforeW = Math.min(100, (item.before / leaks.scaleMax) * 100);
              const afterW = item.after > 0 ? Math.max((item.after / leaks.scaleMax) * 100, 3.2) : 0;
              return (
                <li key={item.label} className={s.leakRow}>
                  <div className={s.leakMeta}>
                    <span>{item.label}</span>
                    <span className={s.nums}>
                      <span>{item.before.toFixed(1)}%</span>
                      <SmallArrow />
                      <strong>{item.after === 0 ? '0%' : `${item.after.toFixed(1)}%`}</strong>
                    </span>
                  </div>
                  <div className={s.track} aria-hidden="true">
                    <div className={s.tickLine} style={{ left: '33.33%' }} />
                    <div className={s.tickLine} style={{ left: '66.67%' }} />
                    <div className={s.barBefore} style={{ width: `${beforeW}%` }} />
                    <div
                      className={item.after === 0 ? s.barZero : s.barAfter}
                      style={item.after > 0 ? { width: `${afterW}%` } : undefined}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className={s.leakScale} aria-hidden="true">
            {leaks.ticks.map((t, idx) => (
              <span key={t}>{idx === 0 || idx === leaks.ticks.length - 1 ? `${t} of spend` : t}</span>
            ))}
          </div>
        </div>
      </div>

      <div className={s.sheetFoot}>
        <span>Google Ads · Jul to Dec 2026 (% of conversions &amp; spend)</span>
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
                <span>Sep · Indexing &amp; links (6.6x)</span>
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
        <p>
          At PhysioMax Wellness, Google Ads was optimising for taps on map directions. I connected Jane booking tracking, cut unstaffed overnight and competitor spend, and built an automated booking report for the owner.
        </p>
        <p className={s.secondary}>
          I also build and maintain search structure, Google Business Profiles and condition or service guides that grow organic traffic over time.
        </p>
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

      <MetricsDeck className={s.deck}>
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

        <div className={s.panels}>
          <PhysiomaxSheet />
          <KinetikareSheet />
          <EndorphinsSheet />
        </div>
      </MetricsDeck>
    </section>
  );
}
