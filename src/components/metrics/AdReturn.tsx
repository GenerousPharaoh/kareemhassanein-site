import type { CSSProperties } from 'react';
import { PHYSIOMAX_METRICS } from '@/content/metrics';
import s from './AdReturn.module.css';

const { adReturn, firstVisits, pelvicShare } = PHYSIOMAX_METRICS;

/** Ad spend above, what it returned below, on one scale. The return runs past 2x and fades out. */
export function AdReturnChart({ large = false }: { large?: boolean }) {
  return (
    <div className={s.frame}>
      <div className={s.return} data-large={large || undefined}>
        <div className={s.head}>
          <span className={s.title}>{adReturn.title}</span>
          <span className={s.basis}>{adReturn.basis}</span>
        </div>
        <div className={s.bars} role="img" aria-label={`The ads returned ${adReturn.returnValue.toLowerCase()} what was spent on them.`}>
          <div className={s.row}>
            <span className={s.name}>{adReturn.spendLabel}</span>
            <div className={s.lane}>
              <div className={s.spend}>{adReturn.spendValue}</div>
            </div>
          </div>
          <div className={s.row}>
            <span className={s.name}>{adReturn.returnLabel}</span>
            <div className={s.lane}>
              <div className={s.back}><b>{adReturn.returnValue}</b></div>
              <span className={s.covered}>{adReturn.covered}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FirstVisits() {
  return (
    <div className={s.block}>
      <div className={s.head}>
        <span className={s.title}>{firstVisits.title}</span>
      </div>
      <ul className={s.visits}>
        {firstVisits.rows.map(row => (
          <li key={row.label}>
            <div className={s.meta}>
              <span>{row.label}</span>
              <strong>{row.display}</strong>
            </div>
            <div className={s.pair} aria-hidden="true">
              <div style={{ width: '50%' }} />
              <div style={{ width: `${row.ratio * 50}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PelvicShare({ note = false }: { note?: boolean }) {
  return (
    <div className={s.block}>
      <div className={s.head}>
        <span className={s.title}>{pelvicShare.title}</span>
      </div>
      <ul className={s.visits}>
        {[pelvicShare.spend, pelvicShare.patients].map((row, i) => (
          <li key={row.label}>
            <div className={s.meta}>
              <span>{row.label}</span>
              <strong data-quiet={i === 0 || undefined}>{row.pct}%</strong>
            </div>
            <div className={s.part} aria-hidden="true">
              <div data-quiet={i === 0 || undefined} style={{ width: `${row.pct}%` }} />
            </div>
          </li>
        ))}
      </ul>
      {note && <p className={s.note}>{pelvicShare.note}</p>}
    </div>
  );
}
