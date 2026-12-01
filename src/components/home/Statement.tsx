import Link from 'next/link';
import { Picture } from '@/components/media/Picture';
import type { Still } from '@/lib/media';
import s from './Statement.module.css';

/**
 * A run of text, or a small piece of the work set into the line beside the word it shows. Every
 * piece has the same height and corners; its width follows the picture.
 */
type Piece = string | { text: string; still: Still; label: string };

type Props = {
  pieces: Piece[];
  body: string;
  links: { href: string; label: string }[];
};

export function Statement({ pieces, body, links }: Props) {
  return (
    <section className={`paper ${s.statement}`} aria-labelledby="who-h" data-theme="light">
      <div className={`container ${s.grid}`}>
        <h2 id="who-h" className={s.text}>
          {pieces.map((p, i) =>
            typeof p === 'string' ? (
              <span key={i}>
                {p}
              </span>
            ) : (
              <span key={i} className={s.inline}>
                {p.text}
                <span className={s.chip} aria-hidden="true" title={p.label} style={{ ['--ratio' as string]: (p.still.w / p.still.h).toFixed(3) }}>
                  <span className={s.chipImg}>
                    <Picture media={p.still} sizes="160px" />
                  </span>
                </span>
                ,
              </span>
            ),
          )}
        </h2>
        <div className={s.caption}>
          <p className={s.body}>{body}</p>
          <div className={s.links}>
            {links.map((link) => (
              <Link key={link.href} href={link.href} className={s.more}>
                {link.label}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
