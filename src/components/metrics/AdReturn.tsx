import type { CSSProperties } from 'react';
import { PHYSIOMAX_METRICS } from '@/content/metrics';
import s from './AdReturn.module.css';

const { adReturn, newPatients, firstVisits, pelvicShare } = PHYSIOMAX_METRICS;
const share = (ratio: number) => `${((ratio / adReturn.total) * 100).toFixed(2)}%`;

/** Ad spend on top, what the clinic billed and booked below it, on one scale. */
export function AdReturnChart({ large = false }: { large?: boolean }) {
  const { billed, booked } = adReturn;
  return (
    <div className={s.frame}>
      <div className={s.return} data-large={large || undefined}>
        <div className={s.head}>
          <span className={s.title}>{adReturn.title}</span>
          <span className={s.basis}>{adReturn.basis}</span>
        </div>
        <div
          className={s.bars}
          role="img"
          aria-label={`${adReturn.revenueLabel} was ${adReturn.totalLabel} ad spend: ${billed.display} billed and ${booked.display} booked for December.`}
          style={{ '--one': share(1) } as CSSProperties}
        >
          <div className={s.row}>
            <span className={s.name}>{adReturn.spendLabel}</span>
            <div className={s.lane}>
              <div className={s.spend} style={{ width: share(1) }}>{adReturn.spendValue}</div>
            </div>
          </div>
          <div className={s.row}>
            <span className={s.name}>{adReturn.revenueLabel}</span>
            <div className={s.lane}>
              <div className={s.billed} style={{ width: share(billed.ratio) }}>
                <span>{billed.label}</span>
                <b>{billed.display}</b>
              </div>
              <div className={s.booked} style={{ width: share(booked.ratio) }}>
                <span>{booked.label}</span>
                <b>{booked.display}</b>
              </div>
              <span className={s.covered}>{adReturn.covered}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** One mark per person: solid when an ad click or call was matched, open when they named the ad. */
export function NewPatients({ figure = false }: { figure?: boolean }) {
  const { total, matched, stated } = newPatients;
  return (
    <div className={s.block}>
      <div className={s.head}>
        <span className={s.title}>{newPatients.title}</span>
        {figure && <strong className={s.figure}>{total}</strong>}
      </div>
      <div className={s.people} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} data-stated={i >= matched.count || undefined} />
        ))}
      </div>
      <ul className={s.key}>
        <li><i aria-hidden="true" /><span><b>{matched.count}</b> {matched.label}</span></li>
        <li><i aria-hidden="true" data-stated="" /><span><b>{stated.count}</b> {stated.label}</span></li>
      </ul>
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

export function PelvicShare() {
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
      <p className={s.note}>{pelvicShare.note}</p>
    </div>
  );
}
