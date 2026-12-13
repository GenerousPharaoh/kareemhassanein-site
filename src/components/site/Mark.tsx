import type { ReactNode } from 'react';
import { SITE } from '@/content/site';
import s from './Mark.module.css';

// The same SVG also serves as the standalone logo in structured data.
// Separate references let the two words stack beside the emblem on small screens.
const artwork = '/identity/kareem-hassanein.svg';

export function Mark({ children }: { children?: ReactNode }) {
  return (
    <span className={s.mark} data-wordmark>
      <span className="sr-only">{SITE.name}</span>
      <svg className={s.emblem} viewBox="0 0 960 982" aria-hidden="true">
        <use href={`${artwork}#emblem`} />
      </svg>
      <span>
        <span className={s.name} aria-hidden="true">
          <svg viewBox="0 0 555 102"><use href={`${artwork}#kareem`} /></svg>
          <svg viewBox="0 0 768 102"><use href={`${artwork}#hassanein`} /></svg>
        </span>
        {children}
      </span>
    </span>
  );
}
