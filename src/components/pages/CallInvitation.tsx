import Link from 'next/link';
import type { ReactNode } from 'react';
import { SITE } from '@/content/site';
import s from './CallInvitation.module.css';

type Props = {
  id: string;
  title?: ReactNode;
  text: ReactNode;
  track: string;
  site?: string;
};

export function CallTitle() {
  return <span className={s.words} data-call-title>Book a <em>call</em></span>;
}

/** The sheet sits behind the folded pocket until it opens into the request form. */
function Invitation() {
  return (
    <span className={s.envelope} aria-hidden="true">
      <span className={s.lining} />
      <span className={s.letter} data-call-paper>
        <svg viewBox="0 0 960 982" fillRule="evenodd" strokeLinejoin="round" fill="currentColor" stroke="currentColor">
          <use href="/identity/kareem-hassanein.svg#emblem" />
        </svg>
      </span>
      <span className={s.front} data-call-pocket>
        <span className={s.pocket} />
        <span className={s.fold} />
      </span>
    </span>
  );
}

export function CallInvitation({ id, title, text, track, site }: Props) {
  const href = site ? `${SITE.bookingHref}?site=${encodeURIComponent(site)}` : SITE.bookingHref;
  return (
    <section id="call" className={s.section} aria-labelledby={id} data-invitation data-theme="dark">
      <div className={`container ${s.layout}`}>
        <h2 id={id}>
          <Link href={href} className={s.call} data-track={track} data-call-link>
            <CallTitle />
            <svg className={s.arrow} viewBox="0 0 32 32" aria-hidden="true">
              <path d="M7 25 25 7M7 7h18v18" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <Invitation />
          </Link>
        </h2>
        <p className={s.text}>{title && <strong>{title}{' '}</strong>}{text}</p>
      </div>
    </section>
  );
}
