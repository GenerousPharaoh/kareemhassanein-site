'use client';

import { useRef, useState } from 'react';
import s from './FolioStory.module.css';

const roles = [
  { employer: 'Juneleaf Goods', title: 'Operations Planning Manager', score: 92 },
  { employer: 'Fern & Kiln', title: 'Supply Planning Lead', score: 86 },
  { employer: 'Portlight Paper', title: 'Distribution Manager', score: 76 },
];

const stages = {
  proposed: {
    label: 'Suggested rule',
    text: 'The applicant passed on three other jobs at Juneleaf Goods. Rank roles there lower?',
  },
  review: {
    label: 'Rule review',
    text: 'Juneleaf drops from 92 to 82. Later, the applicant pursues another Juneleaf job. Keep the rule?',
  },
  declined: {
    label: 'Rule declined',
    text: 'The order stays the same. Folio remembers the decision and retires this suggestion.',
  },
  kept: {
    label: 'Rule kept',
    text: 'This job was an exception. Folio keeps ranking other Juneleaf roles lower.',
  },
  retired: {
    label: 'Rule removed',
    text: 'Folio removes the adjustment. Juneleaf returns to the top of this shortlist.',
  },
};
type Stage = keyof typeof stages;

export function FolioRanking() {
  const [stage, setStage] = useState<Stage>('proposed');
  const firstAction = useRef<HTMLButtonElement>(null);
  const lowered = stage === 'review' || stage === 'kept';
  const ranking = roles.map((role, index) => ({
    ...role,
    score: lowered && index === 0 ? role.score - 10 : role.score,
    featured: index === 0,
  })).sort((a, b) => b.score - a.score);

  function choose(next: Stage) {
    // The two choices become a single replay button after a decision.
    firstAction.current?.focus({ preventScroll: true });
    setStage(next);
  }

  return (
    <div className={s.demo} role="group" aria-labelledby="folio-shortlist">
      <div className={s.listHead}>
        <h3 id="folio-shortlist">Sample shortlist</h3>
        <span>Score / 100</span>
      </div>
      <ol className={s.ranking} data-stage={stage}>
        {ranking.map(({ employer, title, score, featured }) => (
          <li key={employer} data-featured={featured || undefined}>
            <div>
              <strong>{employer}</strong>
              <span>{title}</span>
            </div>
            <div className={s.track} aria-hidden="true"><div style={{ width: `${score}%` }} /></div>
            <span className={s.score}>{score}</span>
          </li>
        ))}
      </ol>
      <div className={s.decision}>
        <div className={s.prompt} role="status" aria-atomic="true">
          {Object.entries(stages).map(([key, item]) => (
            <div key={key} aria-hidden={stage !== key}>
              <h4>{item.label}</h4>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
        <div className={s.choices} data-folio-choices>
          {stage === 'proposed' ? (
            <>
              <button ref={firstAction} type="button" onClick={() => choose('review')}>Rank lower</button>
              <button type="button" onClick={() => choose('declined')}>Decline</button>
            </>
          ) : stage === 'review' ? (
            <>
              <button ref={firstAction} type="button" onClick={() => choose('kept')}>Keep rule</button>
              <button type="button" onClick={() => choose('retired')}>Remove rule</button>
            </>
          ) : (
            <button ref={firstAction} type="button" onClick={() => choose('proposed')}>Start over</button>
          )}
        </div>
        <noscript>
          <style>{'[data-folio-choices]{display:none}'}</style>
          <p>With approval, Juneleaf drops from 92 to 82, just below Fern &amp; Kiln. When the applicant pursues another Juneleaf job, Folio asks whether to keep the rule.</p>
        </noscript>
      </div>
    </div>
  );
}
