import Link from 'next/link';
import { Picture } from '@/components/media/Picture';
import { PortraitFrame } from '@/components/media/PortraitFrame';
import type { Still } from '@/lib/media';
import s from './Statement.module.css';

/**
 * A run of text, or a small piece of the work set into the line beside the word it shows. Every
 * piece has the same height and corners; its width follows the picture.
 */
export type Piece = string | { still: Still; label: string };

type Props = {
  pieces: Piece[];
  body: string;
  link: { href: string; label: string };
  portrait: Still;
};

/**
 * Client captures sit inline with the statement, with a portrait beside the biography.
 */
export function Statement({ pieces, body, link, portrait }: Props) {
  return (
    <section className={`paper ${s.statement}`} aria-labelledby="who-h" data-theme="light">
      <div className={`container ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="who-h" className={s.text}>
            {pieces.map((p, i) =>
              typeof p === 'string' ? (
                <span key={i}>
                  {p}
                </span>
              ) : (
                <span key={i} className={s.chip} aria-hidden="true" title={p.label} style={{ ['--ratio' as string]: (p.still.w / p.still.h).toFixed(3) }}>
                  <span className={s.chipImg}>
                    <Picture media={p.still} sizes="160px" />
                  </span>
                </span>
              ),
            )}
          </h2>
        </div>
        <figure className={s.portrait}>
          <PortraitFrame media={portrait} sizes="(min-width: 900px) 230px, clamp(82px, 23vw, 132px)" />
        </figure>
        <div className={s.caption}>
            <p className={s.body}>
              {body}
            </p>
            <Link href={link.href} className={s.more}>
              {link.label}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
        </div>
      </div>
    </section>
  );
}
