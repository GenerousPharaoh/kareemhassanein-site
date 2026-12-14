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

export function CallInvitation({ id, title, text, track, site }: Props) {
  const href = site ? `${SITE.bookingHref}?site=${encodeURIComponent(site)}` : SITE.bookingHref;
  return (
    <section id="call" className={s.section} aria-labelledby={id} data-invitation data-theme="dark">
      <div className={`container ${s.layout}`}>
        <h2 id={id} className={s.heading}>
          <Link href={href} className={s.call} data-track={track} data-call-link>
            <CallTitle />
            <span className={s.arrow} aria-hidden="true">
              <svg viewBox="0 0 32 32">
                <path d="M7 25 25 7M7 7h18v18" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </h2>
        <div className={s.detail}>
          <p className={s.text}>{title && <strong>{title}{' '}</strong>}{text}</p>
        </div>
      </div>
    </section>
  );
}
