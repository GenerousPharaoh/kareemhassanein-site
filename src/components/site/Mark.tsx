import type { ReactNode } from 'react';
import { SITE } from '@/content/site';
import s from './Mark.module.css';

export function KhEmblem({ className, crop }: { className?: string; crop?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 656 510" aria-hidden="true"
      preserveAspectRatio={crop ? 'xMidYMid slice' : undefined}>
      <path d="M0 0H144V7C124 14 109 35 109 65V254L264 71C284 47 284 19 262 7V0H405V7C385 15 362 35 335 64L192 228L346 441C368 472 387 492 409 503V510H256V503C278 492 278 468 256 437L144 282L109 322V445C109 475 124 496 144 503V510H0V503C20 496 35 475 35 445V65C35 35 20 14 0 7Z" />
      <path d="M291 155L365 72V231H547V65C547 35 532 14 512 7V0H656V7C636 14 621 35 621 65V445C621 475 636 496 656 503V510H512V503C532 496 547 475 547 445V276H365V425L291 322Z" />
    </svg>
  );
}

export function Mark({ children }: { children?: ReactNode }) {
  return (
    <span className={s.mark} data-wordmark>
      <KhEmblem className={s.emblem} />
      <span className={s.copy}>
        <span className={s.name}>{SITE.name}</span>
        {children}
      </span>
    </span>
  );
}
