'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { Picture } from '@/components/media/Picture';
import { PortraitFrame } from '@/components/media/PortraitFrame';
import { alreadyShown, getGsap, useGsap } from '@/lib/gsap';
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
 * Who builds it: one long sentence on a light sheet, lit word by word as it scrolls into place,
 * with client captures in the line and a printed portrait beside its caption.
 */
export function Statement({ pieces, body, link, portrait }: Props) {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduce }) => {
    if (reduce) return;
    const { gsap } = getGsap();
    const el = root.current!;
    const text = el.querySelector<HTMLElement>('[data-lit]')!;
    // Already on screen (a reload part-way down): it stays as it was drawn.
    if (alreadyShown(text)) return;
    // The sentence is always in full ink. Only the small pictures in it move: each settles from a closer
    // framing as the sentence comes up the screen, one after another.
    const tl = gsap.timeline({ scrollTrigger: { trigger: text, start: 'top 92%', end: 'top 46%', scrub: 0.3 } });
    el.querySelectorAll<HTMLElement>('[data-chip] img').forEach((img, i) => {
      tl.fromTo(img, { scale: 1.3, force3D: true }, { scale: 1, ease: 'power2.out', duration: 1, force3D: true }, i * 0.3);
    });

    gsap.fromTo(el.querySelectorAll('[data-after]'), { y: 18 }, { y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: el.querySelector('[data-after]'), start: 'top 92%', once: true } });
  });

  return (
    <section ref={root} className={`paper ${s.statement}`} aria-labelledby="who-h" data-theme="light">
      <div className={`container ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="who-h" className={s.text} data-lit>
            {pieces.map((p, i) =>
              typeof p === 'string' ? (
                <span key={i} data-words>
                  {p}
                </span>
              ) : (
                <span key={i} className={s.chip} data-chip aria-hidden="true" title={p.label} style={{ ['--ratio' as string]: (p.still.w / p.still.h).toFixed(3) }}>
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
            <p className={s.body} data-after>
              {body}
            </p>
            <Link href={link.href} className={s.more} data-after>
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
