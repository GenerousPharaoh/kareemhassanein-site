import Link from 'next/link';
import { caseBySlug } from '@/content/cases';
import {
  ENDORPHINS_METRICS,
  KINETIKARE_METRICS,
  PHYSIOMAX_METRICS,
  type MonthlyPoint,
} from '@/content/metrics';
import { paletteVars } from '@/lib/palette';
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
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function monotonePath(points: ReadonlyArray<{ x: number; y: number }>): string {
  const n = points.length;
  if (n === 0) return '';
  if (n === 1) return `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;

  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dxi = points[i + 1].x - points[i].x;
    const dyi = points[i + 1].y - points[i].y;
    dx.push(dxi);
    m.push(dyi / dxi);
  }

  const tangents: number[] = new Array(n);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) {
      tangents[i] = 0;
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      tangents[i] = (w1 + w2) / (w1 / m[i - 1] + w2 / m[i]);
    }
  }

  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / m[i];
      const b = tangents[i + 1] / m[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const t = 3 / h;
        tangents[i] = t * a * m[i];
        tangents[i + 1] = t * b * m[i];
      }
    }
  }

  let d = `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const step = dx[i] / 3;
    d += ` C${(p0.x + step).toFixed(2)},${(p0.y + tangents[i] * step).toFixed(2)} ${(p1.x - step).toFixed(2)},${(p1.y - tangents[i + 1] * step).toFixed(2)} ${p1.x.toFixed(2)},${p1.y.toFixed(2)}`;
  }
  return d;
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
        <div className={s.chartHead}>
          <span className={s.chartTitle}>{leaks.title}</span>
          <span className={s.legend} aria-hidden="true">
            <span className={s.keyBefore}>Before</span>
            <span className={s.keyAfter}>After</span>
          </span>
        </div>
        <ul className={s.leaks}>
          {leaks.items.map((item) => {
            const beforeW = (item.before / leaks.scaleMax) * 100;
            const afterW = item.after > 0 ? Math.max((item.after / leaks.scaleMax) * 100, 3) : 0;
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
      </div>

      <div className={s.sheetFoot}>
        <span>Google Ads · Jul to Dec 2026</span>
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
  const H = 156;
  const n = curve.points.length;
  const coords = curve.points.map((pt: MonthlyPoint, i: number) => ({
    x: ((i + 0.5) / n) * W,
    y: H - (pt.value / curve.max) * H,
    pt,
    i,
  }));
  const lineD = monotonePath(coords);
  const areaD = `${lineD} L${coords[n - 1].x.toFixed(2)},${H} L${coords[0].x.toFixed(2)},${H} Z`;

  return (
    <div id="metrics-kinetikare" className={`${s.sheet} ${s.kinetikare}`} style={paletteVars(palette)}>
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
          <span className={s.badge}>Nov 56x · Dec* 87x</span>
        </div>

        <div className={s.curveGrid}>
          <div className={s.yTicks} aria-hidden="true">
            <span>90x</span>
            <span>60x</span>
            <span>30x</span>
            <span>0</span>
          </div>
          <div className={s.curveCol}>
            <div className={s.plot} aria-hidden="true">
              <div className={s.hline} style={{ bottom: '100%' }} />
              <div className={s.hline} style={{ bottom: '66.67%' }} />
              <div className={s.hline} style={{ bottom: '33.33%' }} />
              <div className={s.hbase} />
              <svg className={s.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                <defs>
                  <linearGradient id="kk-home-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--case-accent)" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="var(--case-accent)" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={areaD} fill="url(#kk-home-grad)" />
                <path
                  d={lineD}
                  fill="none"
                  stroke="var(--case-accent)"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {coords.map(({ pt, i }) => (
                <span
                  key={pt.short}
                  className={i >= 8 ? s.ptActive : s.pt}
                  style={{
                    left: `${((i + 0.5) / n) * 100}%`,
                    bottom: `${(pt.value / curve.max) * 100}%`,
                  }}
                />
              ))}
            </div>
            <div className={s.months} aria-hidden="true">
              {curve.points.map((pt, i) => (
                <span
                  key={pt.short}
                  data-mobile-keep={i === 0 || i === 3 || i === 6 || i === 9 || i === 11 ? '' : undefined}
                  data-edge={i === 0 ? 'start' : i === 11 ? 'end' : undefined}
                >
                  {pt.short}
                </span>
              ))}
            </div>
          </div>
        </div>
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
  return (
    <div id="metrics-endorphins" className={`${s.sheet} ${s.endorphins}`} style={paletteVars(palette)}>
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
          <span className={s.badge}>Nov 368 (+268%)</span>
        </div>

        <div className={s.curveGrid} aria-hidden="true">
          <div className={s.yTicks}>
            <span>400</span>
            <span>300</span>
            <span>200</span>
            <span>100</span>
            <span>0</span>
          </div>

          <div className={s.barsWrap}>
            <div className={s.barsBox}>
              <div className={s.hline} style={{ bottom: '100%' }} />
              <div className={s.hline} style={{ bottom: '75%' }} />
              <div className={s.hline} style={{ bottom: '50%' }} />
              <div className={s.base100} style={{ bottom: `${(series.baseline / series.max) * 100}%` }} />
              <div className={s.hbase} />

              <div className={s.cols}>
                {series.bars.map((bar) => (
                  <div key={bar.short} className={s.colBox}>
                    <div
                      className={s.colBar}
                      data-phase={bar.phase}
                      style={{ height: `${(bar.value / series.max) * 100}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className={s.colTicks}>
              {series.bars.map((bar, i) => (
                <span
                  key={bar.short}
                  className={s.colTick}
                  data-mobile-keep={i === 0 || i === 3 || i === 6 || i === 9 || i === 13 ? '' : undefined}
                  data-edge={i === 0 ? 'start' : i === 13 ? 'end' : undefined}
                >
                  {bar.short}
                </span>
              ))}
            </div>
          </div>
        </div>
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
  { id: 'physiomax', client: 'PhysioMax', kind: 'Google Ads' },
  { id: 'kinetikare', client: 'KinetiKare', kind: 'Search growth' },
  { id: 'endorphins', client: 'Endorphins', kind: 'Local search' },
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

      <fieldset className={s.deck}>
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
      </fieldset>
    </section>
  );
}
