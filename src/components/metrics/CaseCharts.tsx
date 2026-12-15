import {
  ENDORPHINS_METRICS,
  KINETIKARE_METRICS,
  PHYSIOMAX_METRICS,
  TECHNIQUES_METRICS,
  type MetricHighlight,
  type MonthlyPoint,
} from '@/content/metrics';
import s from './CaseCharts.module.css';

/** Fritsch-Carlson monotone cubic spline so steep inflections never overshoot or dip below neighbours. */
function monotonePath(points: ReadonlyArray<{ x: number; y: number }>): string {
  const n = points.length;
  if (n === 0) return '';
  if (n === 1) return `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;

  const dx: number[] = [];
  const dy: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dxi = points[i + 1].x - points[i].x;
    const dyi = points[i + 1].y - points[i].y;
    dx.push(dxi);
    dy.push(dyi);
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
    const c1x = p0.x + step;
    const c1y = p0.y + tangents[i] * step;
    const c2x = p1.x - step;
    const c2y = p1.y - tangents[i + 1] * step;
    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p1.x.toFixed(2)},${p1.y.toFixed(2)}`;
  }
  return d;
}

function ArrowGlyph() {
  return (
    <svg className={s.arrow} viewBox="0 0 14 14" aria-hidden="true">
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

export function MetricHighlights({ items }: { items: ReadonlyArray<MetricHighlight> }) {
  return (
    <dl className={s.kpis}>
      {items.map((item) => (
        <div key={item.label} className={s.kpi}>
          <dt className={s.kpiLabel}>{item.label}</dt>
          <dd className={s.kpiValue}>{item.value}</dd>
          <dd className={s.kpiDetail}>{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PhysiomaxAdsChart({ compact = false }: { compact?: boolean }) {
  const { goalMix, leaks, highlights, footnote } = PHYSIOMAX_METRICS;
  return (
    <div className={s.stack}>
      <MetricHighlights items={highlights} />

      <figure className={s.panel}>
        <figcaption className={s.panelHead}>
          <span className={s.panelTitle}>{goalMix.title}</span>
        </figcaption>

        <div className={s.goalRows}>
          <div className={s.goalRow}>
            <div className={s.goalMeta}>
              <span className={s.goalPeriod}>{goalMix.before.period}</span>
              <span className={s.goalNote}>{goalMix.before.note}</span>
            </div>
            <div className={s.segmented} role="img" aria-label="Before rebuild: 97.5% map-direction taps, 2.5% ad calls, 0% online bookings">
              <div className={`${s.seg} ${s.segWaste}`} style={{ width: '97.5%' }}>
                <span>Map-direction taps · 97.5%</span>
              </div>
              <div className={`${s.seg} ${s.segSecondary}`} style={{ width: '2.5%' }} />
            </div>
          </div>

          <div className={s.goalRow}>
            <div className={s.goalMeta}>
              <span className={s.goalPeriod}>{goalMix.after.period}</span>
              <span className={s.goalNoteAccent}>{goalMix.after.note}</span>
            </div>
            <div className={s.segmented} role="img" aria-label="After tracking setup: 72% Jane online bookings, 28% phone calls 60 seconds or longer">
              <div className={`${s.seg} ${s.segPrimary}`} style={{ width: '72%' }}>
                <span>Jane online bookings · 72%</span>
              </div>
              <div className={`${s.seg} ${s.segSecondary}`} style={{ width: '28%' }}>
                <span>Calls · 28%</span>
              </div>
            </div>
          </div>
        </div>
      </figure>

      <figure className={s.panel}>
        <figcaption className={s.panelHead}>
          <span className={s.panelTitle}>{leaks.title}</span>
          <span className={s.legendPair} aria-hidden="true">
            <span className={s.dotBefore}>Before audit</span>
            <span className={s.dotAfter}>After cleanup</span>
          </span>
        </figcaption>

        <ul className={s.leakList}>
          {leaks.items.map((item) => {
            const beforeWidth = (item.before / leaks.scaleMax) * 100;
            const afterWidth = item.after > 0 ? Math.max((item.after / leaks.scaleMax) * 100, 3) : 0;
            return (
              <li key={item.label} className={s.leakItem}>
                <div className={s.leakTop}>
                  <div>
                    <span className={s.leakName}>{item.label}</span>
                    {!compact && <span className={s.leakBasis}>{item.basis}</span>}
                  </div>
                  <span className={s.leakNumbers}>
                    <span className={s.numBefore}>{item.before.toFixed(1)}%</span>
                    <ArrowGlyph />
                    <strong className={s.numAfter}>{item.after === 0 ? '0%' : `${item.after.toFixed(1)}%`}</strong>
                  </span>
                </div>
                <div className={s.leakTrack} aria-hidden="true">
                  <div className={s.leakBarBefore} style={{ width: `${beforeWidth}%` }} />
                  <div
                    className={item.after === 0 ? s.leakZeroMark : s.leakBarAfter}
                    style={item.after > 0 ? { width: `${afterWidth}%` } : undefined}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </figure>

      <p className={s.footnote}>{footnote}</p>
    </div>
  );
}

export function KinetikareGrowthChart({ compact = false }: { compact?: boolean }) {
  const { curve, highlights, canadaAndFoundation, footnote } = KINETIKARE_METRICS;
  const W = 600;
  const H = 180;
  const n = curve.points.length;

  const coords = curve.points.map((pt: MonthlyPoint, i: number) => ({
    x: ((i + 0.5) / n) * W,
    y: H - (pt.value / curve.max) * H,
    pt,
    i,
  }));

  const lineD = monotonePath(coords);
  const first = coords[0];
  const last = coords[coords.length - 1];
  const areaD = `${lineD} L${last.x.toFixed(2)},${H} L${first.x.toFixed(2)},${H} Z`;
  const gradId = compact ? 'kk-area-home' : 'kk-area-case';

  return (
    <div className={s.stack}>
      <MetricHighlights items={highlights} />

      <figure className={s.panel}>
        <figcaption className={s.panelHead}>
          <span className={s.panelTitle}>{curve.title}</span>
          <span className={s.peakBadge}>Nov 56x · Dec* 87x</span>
        </figcaption>

        <div className={s.curveWrap}>
          <div className={s.yAxis} aria-hidden="true">
            <span>90x</span>
            <span>60x</span>
            <span>30x</span>
            <span>0</span>
          </div>

          <div className={s.curveMain}>
            <div className={s.plotBox} aria-hidden="true">
              <div className={s.gridLine} style={{ bottom: '100%' }} />
              <div className={s.gridLine} style={{ bottom: '66.67%' }} />
              <div className={s.gridLine} style={{ bottom: '33.33%' }} />
              <div className={s.gridBase} />

              <svg className={s.plotSvg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--case-accent)" stopOpacity="0.30" />
                    <stop offset="100%" stopColor="var(--case-accent)" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={areaD} fill={`url(#${gradId})`} />
                <path
                  d={lineD}
                  fill="none"
                  stroke="var(--case-accent)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {coords.map(({ pt, i }) => {
                const leftPct = ((i + 0.5) / n) * 100;
                const bottomPct = (pt.value / curve.max) * 100;
                const keyPoint = i >= 8;
                return (
                  <span key={pt.short}>
                    {pt.milestone && (
                      <span
                        className={s.dropGuide}
                        style={{ left: `${leftPct}%`, height: `${bottomPct}%` }}
                      />
                    )}
                    <span
                      className={keyPoint ? s.dotActive : s.dot}
                      style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}
                    />
                  </span>
                );
              })}
            </div>

            <div className={s.xAxis} aria-hidden="true">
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

        <ul className={s.milestones}>
          <li>
            <strong>Sep (6.6x):</strong> Indexing and internal links rebuilt
          </li>
          <li>
            <strong>Oct to Nov (12x to 56x):</strong> Imaging-report and comparison guides
          </li>
        </ul>

        <table className="sr-only">
          <caption>{curve.title}</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Indexed daily organic clicks</th>
            </tr>
          </thead>
          <tbody>
            {curve.points.map((pt) => (
              <tr key={pt.month}>
                <td>{pt.month}</td>
                <td>{pt.value.toFixed(1)}x</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>

      {!compact && (
        <div className={s.splitPanels}>
          <figure className={s.panel}>
            <figcaption className={s.panelHead}>
              <span className={s.panelTitle}>{canadaAndFoundation.canadaTitle}</span>
            </figcaption>
            <ul className={s.hbarList}>
              {canadaAndFoundation.canadaBars.map((bar) => (
                <li key={bar.label} className={s.hbarRow}>
                  <div className={s.hbarMeta}>
                    <span>{bar.label}</span>
                    <strong>{bar.display}</strong>
                  </div>
                  <div className={s.hbarTrack} aria-hidden="true">
                    <div
                      className={bar.active ? s.hbarFillAccent : s.hbarFillMuted}
                      style={{ width: `${(bar.value / 800) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </figure>

          <figure className={s.panel}>
            <figcaption className={s.panelHead}>
              <span className={s.panelTitle}>{canadaAndFoundation.foundationTitle}</span>
            </figcaption>
            <div className={s.foundationRows}>
              <div className={s.foundationBlock}>
                <div className={s.hbarMeta}>
                  <span>Pages indexed in Google</span>
                  <span className={s.leakNumbers}>
                    <span className={s.numBefore}>{canadaAndFoundation.indexBefore}%</span>
                    <ArrowGlyph />
                    <strong className={s.numAfter}>{canadaAndFoundation.indexAfter}%</strong>
                  </span>
                </div>
                <div className={s.indexCompare} aria-hidden="true">
                  <div className={s.indexBefore} style={{ width: `${canadaAndFoundation.indexBefore}%` }} />
                  <div className={s.indexAfter} style={{ width: `${canadaAndFoundation.indexAfter}%` }} />
                </div>
              </div>

              <div className={s.foundationBlock}>
                <div className={s.hbarMeta}>
                  <span>Mobile Largest Contentful Paint</span>
                  <span className={s.leakNumbers}>
                    <span className={s.numBefore}>{canadaAndFoundation.lcpBefore} s</span>
                    <ArrowGlyph />
                    <strong className={s.numAfter}>
                      {canadaAndFoundation.lcpAfter} s (-{canadaAndFoundation.lcpDropPct}%)
                    </strong>
                  </span>
                </div>
                <div className={s.dualSpeed} aria-hidden="true">
                  <div className={s.speedRowMini}>
                    <span>Before</span>
                    <div className={s.hbarTrack}>
                      <div className={s.hbarFillMuted} style={{ width: '88%' }} />
                    </div>
                  </div>
                  <div className={s.speedRowMini}>
                    <span>After</span>
                    <div className={s.hbarTrack}>
                      <div
                        className={s.hbarFillAccent}
                        style={{ width: `${(canadaAndFoundation.lcpAfter / 2.5) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </figure>
        </div>
      )}

      <p className={s.footnote}>{footnote}</p>
    </div>
  );
}

export function EndorphinsSearchChart() {
  const { highlights, series, footnote } = ENDORPHINS_METRICS;
  return (
    <div className={s.stack}>
      <MetricHighlights items={highlights} />

      <figure className={s.panel}>
        <figcaption className={s.panelHead}>
          <span className={s.panelTitle}>{series.title}</span>
          <span className={s.peakBadge}>Nov 368 (+268%)</span>
        </figcaption>

        <div className={s.curveWrap} aria-hidden="true">
          <div className={s.yAxis}>
            <span>400</span>
            <span>300</span>
            <span>200</span>
            <span>100</span>
            <span>0</span>
          </div>

          <div className={s.columnsPlot}>
            <div className={s.barsStage}>
              <div className={s.gridLine} style={{ bottom: '100%' }} />
              <div className={s.gridLine} style={{ bottom: '75%' }} />
              <div className={s.gridLine} style={{ bottom: '50%' }} />
              <div className={s.baselineRule} style={{ bottom: `${(series.baseline / series.max) * 100}%` }} />
              <div className={s.gridBase} />

              <div className={s.columns}>
                {series.bars.map((bar) => (
                  <div key={bar.short} className={s.colTrack}>
                    <div
                      className={s.colFill}
                      data-phase={bar.phase}
                      style={{ height: `${(bar.value / series.max) * 100}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className={s.barMonths}>
              {series.bars.map((bar, i) => (
                <span
                  key={bar.short}
                  className={s.colLabel}
                  data-mobile-keep={i === 0 || i === 3 || i === 6 || i === 9 || i === 13 ? '' : undefined}
                  data-edge={i === 0 ? 'start' : i === 13 ? 'end' : undefined}
                >
                  {bar.short}
                </span>
              ))}
            </div>
          </div>
        </div>

        <ul className={s.phaseLegend}>
          {series.phases.map((p) => (
            <li key={p.label} data-phase={p.phase}>
              <span className={s.phaseSwatch} aria-hidden="true" />
              <span>{p.label}</span>
            </li>
          ))}
        </ul>

        <table className="sr-only">
          <caption>{series.title}</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Indexed Google search clicks</th>
            </tr>
          </thead>
          <tbody>
            {series.bars.map((bar) => (
              <tr key={bar.short}>
                <td>{bar.short}</td>
                <td>{bar.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>

      <p className={s.footnote}>{footnote}</p>
    </div>
  );
}

export function TechniquesSpeedChart() {
  const { speed, footnote } = TECHNIQUES_METRICS;
  const targetLeft = (speed.targetSeconds / speed.maxSeconds) * 100;
  const beforeWidth = (speed.beforeSeconds / speed.maxSeconds) * 100;
  const afterWidth = Math.max((speed.afterSeconds / speed.maxSeconds) * 100, 3.5);

  return (
    <div className={s.stack}>
      <figure className={s.panel}>
        <figcaption className={s.panelHead}>
          <span className={s.panelTitle}>{speed.title}</span>
          <span className={s.peakBadge}>{speed.dropLabel}</span>
        </figcaption>

        <div className={s.speedRows}>
          <div className={s.speedItem}>
            <div className={s.hbarMeta}>
              <span>{speed.beforeLabel}</span>
              <span className={s.numBefore}>{speed.beforeSeconds} s</span>
            </div>
            <div className={s.speedTrack} aria-hidden="true">
              <div className={s.targetLine} style={{ left: `${targetLeft}%` }} />
              <div className={s.hbarFillMuted} style={{ width: `${beforeWidth}%` }} />
            </div>
          </div>

          <div className={s.speedItem}>
            <div className={s.hbarMeta}>
              <span>{speed.afterLabel}</span>
              <strong className={s.numAfter}>{speed.afterSeconds} s</strong>
            </div>
            <div className={s.speedTrack} aria-hidden="true">
              <div className={s.targetLine} style={{ left: `${targetLeft}%` }} />
              <div className={s.hbarFillAccent} style={{ width: `${afterWidth}%` }} />
            </div>
          </div>

          <div className={s.targetCaption} aria-hidden="true">
            <span style={{ marginLeft: `min(${targetLeft}%, calc(100% - 14ch))` }}>{speed.targetLabel}</span>
          </div>
        </div>
      </figure>

      <p className={s.footnote}>{footnote}</p>
    </div>
  );
}

export function CaseMetrics({ slug }: { slug: string }) {
  switch (slug) {
    case 'physiomax':
      return <PhysiomaxAdsChart />;
    case 'kinetikare':
      return <KinetikareGrowthChart />;
    case 'endorphins':
      return <EndorphinsSearchChart />;
    case 'techniques-combat':
      return <TechniquesSpeedChart />;
    default:
      return null;
  }
}
