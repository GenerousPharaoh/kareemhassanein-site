import {
  ENDORPHINS_METRICS,
  KINETIKARE_METRICS,
  PHYSIOMAX_METRICS,
  TECHNIQUES_METRICS,
  type KinetikareMonthPoint,
  type MetricHighlight,
} from '@/content/metrics';
import s from './CaseCharts.module.css';

/** Fritsch-Carlson monotone cubic spline so steep inflections never overshoot or dip below neighbours. */
export function monotonePath(points: ReadonlyArray<{ x: number; y: number }>): string {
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

function ArrowGlyph() {
  return (
    <svg className={s.arrow} viewBox="0 0 14 14" aria-hidden="true">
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

export function PhysiomaxAdsChart() {
  const { goalMix, leaks, highlights, footnote } = PHYSIOMAX_METRICS;
  return (
    <div className={s.stack}>
      <MetricHighlights items={highlights} />

      <div className={s.physioPanels}>
        <figure className={s.panel}>
          <figcaption className={s.panelHead}>
            <span className={s.panelTitle}>{goalMix.title}</span>
            <span className={s.legendPair} aria-hidden="true">
              <span className={s.swatchWaste}>Map taps</span>
              <span className={s.swatchPrimary}>Online bookings</span>
              <span className={s.swatchSecondary}>Phone calls</span>
            </span>
          </figcaption>

          <div className={s.goalRows}>
            <div className={s.goalRow}>
              <div className={s.goalMeta}>
                <span className={s.goalPeriod}>{goalMix.before.period}</span>
                <span className={s.goalNote}>{goalMix.before.summary}</span>
              </div>
              <div
                className={s.segmented}
                role="img"
                aria-label="Before rebuild: 97.5% map-direction taps, 2.5% calls, 0% online bookings"
              >
                <div className={`${s.seg} ${s.segWaste}`} style={{ width: '97.5%' }}>
                  <span>Map-direction taps · 97.5%</span>
                </div>
                <div className={`${s.seg} ${s.segSecondary}`} style={{ width: '2.5%' }} />
              </div>
            </div>

            <div className={s.goalRow}>
              <div className={s.goalMeta}>
                <span className={s.goalPeriod}>{goalMix.after.period}</span>
                <span className={s.goalNoteAccent}>{goalMix.after.summary}</span>
              </div>
              <div
                className={s.segmented}
                role="img"
                aria-label="After tracking setup: 72% confirmed Jane bookings, 28% phone calls 60 seconds or longer"
              >
                <div className={`${s.seg} ${s.segPrimary}`} style={{ width: '72%' }}>
                  <span>Confirmed Jane bookings · 72%</span>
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
              <span className={s.dotBefore}>Eliminated waste</span>
              <span className={s.dotAfter}>Remaining spend</span>
            </span>
          </figcaption>

          <ul className={s.leakList}>
            {leaks.items.map((item) => {
              const beforeWidth = Math.min(100, (item.before / leaks.scaleMax) * 100);
              const afterWidth = item.after > 0 ? Math.max((item.after / leaks.scaleMax) * 100, 3) : 0;
              return (
                <li key={item.label} className={s.leakItem}>
                  <div className={s.leakTop}>
                    <div>
                      <span className={s.leakName}>{item.label}</span>
                      <span className={s.leakBasis}>{item.basis}</span>
                    </div>
                    <div className={s.leakRight}>
                      <span className={s.leakNumbers}>
                        <span className={s.numBefore}>{item.before.toFixed(1)}%</span>
                        <ArrowGlyph />
                        <strong className={s.numAfter}>{item.after === 0 ? '0%' : `${item.after.toFixed(1)}%`}</strong>
                      </span>
                      <span className={s.cutPill}>{item.reductionLabel}</span>
                    </div>
                  </div>
                  <div className={s.leakTrack} aria-hidden="true">
                    <div className={s.scaleTick} style={{ left: '33.33%' }} />
                    <div className={s.scaleTick} style={{ left: '66.67%' }} />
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

          <div className={s.scaleLabels} aria-hidden="true">
            {leaks.ticks.map((tick) => (
              <span key={tick}>{tick} of spend</span>
            ))}
          </div>
        </figure>
      </div>

      <p className={s.footnote}>{footnote}</p>
    </div>
  );
}

export function KinetikareGrowthChart() {
  const { curve, highlights, canadaAndFoundation, footnote } = KINETIKARE_METRICS;
  const W = 600;
  const H = 186;
  const n = curve.points.length;

  const coords = curve.points.map((pt: KinetikareMonthPoint, i: number) => ({
    x: ((i + 0.5) / n) * W,
    y: H - (pt.multiple / curve.max) * H,
    pt,
    i,
  }));

  const lineD = monotonePath(coords);
  const first = coords[0];
  const last = coords[coords.length - 1];
  const areaD = `${lineD} L${last.x.toFixed(2)},${H} L${first.x.toFixed(2)},${H} Z`;

  return (
    <div className={s.stack}>
      <MetricHighlights items={highlights} />

      <figure className={`${s.panel} ${s.interactivePanel}`}>
        <figcaption className={s.panelHead}>
          <span className={s.panelTitle}>{curve.title}</span>
          <div className={s.readoutSlot} aria-hidden="true">
            <span className={`${s.peakBadge} ${s.defaultReadout}`}>{curve.defaultReadout}</span>
            {curve.points.map((pt, i) => (
              <span key={pt.month} className={`${s.peakBadge} ${s.monthReadout}`} data-readout={i}>
                {pt.month} · {pt.multiple.toFixed(1)}x ({pt.pctChange})
              </span>
            ))}
          </div>
        </figcaption>

        <div className={s.curveWrap}>
          <div className={s.yAxis} aria-hidden="true">
            {curve.ticks.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          <div className={s.curveMain}>
            <div className={s.plotBox}>
              <div className={s.gridLine} style={{ bottom: '100%' }} aria-hidden="true" />
              <div className={s.gridLine} style={{ bottom: '66.67%' }} aria-hidden="true" />
              <div className={s.gridLine} style={{ bottom: '33.33%' }} aria-hidden="true" />
              <div className={s.gridBase} aria-hidden="true" />

              {/* Direct milestone flags positioned in the open upper-middle canvas */}
              <div className={s.flagPin} style={{ left: `${((8 + 0.5) / n) * 100}%`, bottom: '44%' }} aria-hidden="true">
                <span className={s.flagTag}>Sep · Indexing &amp; links (6.6x)</span>
              </div>
              <div className={s.flagPinOct} style={{ left: `${((9 + 0.5) / n) * 100}%`, bottom: '23%' }} aria-hidden="true">
                <span className={s.flagTag}>Oct · Imaging guides (12.2x)</span>
              </div>

              <svg className={s.plotSvg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="kk-area-case-v2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--case-accent)" stopOpacity="0.34" />
                    <stop offset="70%" stopColor="var(--case-accent)" stopOpacity="0.10" />
                    <stop offset="100%" stopColor="var(--case-accent)" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={areaD} fill="url(#kk-area-case-v2)" />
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
                const keyPoint = i >= 8;
                return (
                  <span key={pt.short} aria-hidden="true">
                    {i === 8 && <span className={s.flagStem} style={{ left: `${leftPct}%`, bottom: `${bottomPct}%`, height: `${44 - bottomPct}%` }} />}
                    {i === 9 && <span className={s.flagStem} style={{ left: `${leftPct}%`, bottom: `${bottomPct}%`, height: `${23 - bottomPct}%` }} />}
                    {i === 10 && (
                      <span className={`${s.pointValue} ${s.restPeak}`} style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}>
                        56x
                      </span>
                    )}
                    {i === 11 && (
                      <span className={`${s.pointValueEnd} ${s.restPeak}`} style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}>
                        87x
                      </span>
                    )}
                    <span
                      className={s.hoverPointVal}
                      data-pt-val={i}
                      data-edge={i === 0 ? 'start' : i === n - 1 ? 'end' : undefined}
                      style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}
                    >
                      {pt.multiple >= 20 ? `${Math.round(pt.multiple)}x` : `${pt.multiple.toFixed(1)}x`}
                    </span>
                    <span
                      className={keyPoint ? s.dotActive : s.dot}
                      data-dot={i}
                      style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}
                    />
                  </span>
                );
              })}

              {/* Zero-JS hover & keyboard inspection columns */}
              <div className={s.hitGrid} style={{ ['--n' as string]: n }}>
                {curve.points.map((pt, i) => (
                  <div
                    key={pt.month}
                    tabIndex={0}
                    className={s.hitCol}
                    data-hit={i}
                    aria-label={`${pt.month}: ${pt.multiple.toFixed(1)} times Q1 baseline (${pt.pctChange}). ${pt.note}.`}
                  />
                ))}
              </div>
            </div>

            <div className={s.xAxis} aria-hidden="true">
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

        <ul className={s.mobileMilestones} aria-hidden="true">
          <li>
            <strong>Sep (6.6x):</strong> Indexing &amp; internal links fixed
          </li>
          <li>
            <strong>Oct (12.2x):</strong> Imaging-report guides added
          </li>
        </ul>
      </figure>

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
                    style={{ width: `${(bar.ratio / 8) * 100}%` }}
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
                <div className={s.indexBefore} style={{ width: `${canadaAndFoundation.indexBefore}%` }}>
                  <span>55% before</span>
                </div>
                <div className={s.indexAfter} style={{ width: `${canadaAndFoundation.indexAfter}%` }}>
                  <span>99% after</span>
                </div>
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
                  <div className={s.miniSpeedTrack}>
                    <div className={s.miniSpeedSlow} style={{ width: `${(canadaAndFoundation.lcpBefore / 2.5) * 100}%` }} />
                  </div>
                  <span className={s.miniSec}>{canadaAndFoundation.lcpBefore} s</span>
                </div>
                <div className={s.speedRowMini}>
                  <span>After</span>
                  <div className={s.miniSpeedTrack}>
                    <div className={s.hbarFillAccent} style={{ width: `${(canadaAndFoundation.lcpAfter / 2.5) * 100}%` }} />
                  </div>
                  <strong className={s.miniSecAccent}>{canadaAndFoundation.lcpAfter} s</strong>
                </div>
                <div className={s.miniRuler}>
                  <span>0 s</span>
                  <span>1.25 s</span>
                  <span>2.5 s good threshold</span>
                </div>
              </div>
            </div>
          </div>
        </figure>
      </div>

      <p className={s.footnote}>{footnote}</p>
    </div>
  );
}

export function EndorphinsSearchChart() {
  const { highlights, series, footnote } = ENDORPHINS_METRICS;
  const n = series.bars.length;
  return (
    <div className={s.stack}>
      <MetricHighlights items={highlights} />

      <figure className={`${s.panel} ${s.interactivePanel}`}>
        <figcaption className={s.panelHead}>
          <span className={s.panelTitle}>{series.title}</span>
          <div className={s.readoutSlot} aria-hidden="true">
            <span className={`${s.peakBadge} ${s.defaultReadout}`}>{series.defaultReadout}</span>
            {series.bars.map((bar, i) => (
              <span key={bar.month} className={`${s.peakBadge} ${s.monthReadout}`} data-readout={i}>
                {bar.month} · {bar.multiple.toFixed(2)}x ({bar.pctChange})
              </span>
            ))}
          </div>
        </figcaption>

        <div className={s.curveWrap}>
          <div className={s.yAxis} aria-hidden="true">
            {series.ticks.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          <div className={s.columnsPlot}>
            <div className={s.barsStage}>
              <div className={s.gridLine} style={{ bottom: '100%' }} aria-hidden="true" />
              <div className={s.gridLine} style={{ bottom: '75%' }} aria-hidden="true" />
              <div className={s.gridLine} style={{ bottom: '50%' }} aria-hidden="true" />
              <div className={s.baselineRule} style={{ bottom: `${(series.baseline / series.max) * 100}%` }} aria-hidden="true" />
              <div className={s.gridBase} aria-hidden="true" />

              {/* Era average step guide centered cleanly in the Jun-Jul valley */}
              <div className={s.eraAvgLine} style={{ left: '42.86%', width: '42.86%', bottom: `${(1.91 / series.max) * 100}%` }} aria-hidden="true">
                <span>1.9x avg</span>
              </div>

              <div className={s.columns} aria-hidden="true">
                {series.bars.map((bar, i) => {
                  const pct = (bar.multiple / series.max) * 100;
                  return (
                    <div key={bar.short} className={s.colTrack} data-bar={i}>
                      {i === 13 && (
                        <span className={`${s.barTopLabel} ${s.restPeak}`} style={{ bottom: `${pct}%` }}>
                          3.7x
                        </span>
                      )}
                      <span
                        className={s.barHoverVal}
                        data-bar-val={i}
                        data-edge={i === 0 ? 'start' : i === n - 1 ? 'end' : undefined}
                        style={{ bottom: `${pct}%` }}
                      >
                        {bar.multiple.toFixed(1)}x
                      </span>
                      <div className={s.colFill} data-phase={bar.phase} style={{ height: `${pct}%` }} />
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
                    aria-label={`${bar.month}: ${bar.multiple.toFixed(2)} times previous site average (${bar.pctChange}). ${bar.note}.`}
                  />
                ))}
              </div>
            </div>

            <div className={s.barMonths} aria-hidden="true">
              {series.bars.map((bar, i) => (
                <span
                  key={bar.short}
                  className={s.colLabel}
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

        <ul className={s.eraStrip}>
          {series.phases.map((p) => (
            <li key={p.label} data-phase={p.phase}>
              <span className={s.phaseHead}>
                <span className={s.phaseSwatch} aria-hidden="true" />
                <span>{p.label}</span>
              </span>
              <strong>{p.stat}</strong>
            </li>
          ))}
        </ul>
      </figure>

      <p className={s.footnote}>{footnote}</p>
    </div>
  );
}

export function TechniquesSpeedChart() {
  const { speed, footnote } = TECHNIQUES_METRICS;
  const targetLeft = (speed.targetSeconds / speed.maxSeconds) * 100;
  const beforeWidth = (speed.beforeSeconds / speed.maxSeconds) * 100;
  const afterWidth = Math.max((speed.afterSeconds / speed.maxSeconds) * 100, 4);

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
              <div className={s.fastZone} style={{ width: `${targetLeft}%` }} />
              <div className={s.targetLine} style={{ left: `${targetLeft}%` }} />
              <div className={s.midTickLine} style={{ left: '50%' }} />
              <div className={s.speedBarSlow} style={{ width: `${beforeWidth}%` }} />
            </div>
          </div>

          <div className={s.speedItem}>
            <div className={s.hbarMeta}>
              <span>{speed.afterLabel}</span>
              <strong className={s.numAfter}>{speed.afterSeconds} s</strong>
            </div>
            <div className={s.speedTrack} aria-hidden="true">
              <div className={s.fastZone} style={{ width: `${targetLeft}%` }} />
              <div className={s.targetLine} style={{ left: `${targetLeft}%` }} />
              <div className={s.midTickLine} style={{ left: '50%' }} />
              <div className={s.hbarFillAccent} style={{ width: `${afterWidth}%` }} />
            </div>
          </div>

          <div className={s.ruler} aria-hidden="true">
            {speed.rulerTicks.map((t) => (
              <span
                key={t.label}
                data-accent={'accent' in t && t.accent ? '' : undefined}
                style={{
                  left: `${(t.sec / speed.maxSeconds) * 100}%`,
                  transform: t.sec === 0 ? 'none' : t.sec === speed.maxSeconds ? 'translateX(-100%)' : 'translateX(-50%)',
                }}
              >
                {t.label}
              </span>
            ))}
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
