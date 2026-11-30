import Link from 'next/link';
import type { CSSProperties } from 'react';
import { BrowserFrame, PhoneFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { Exhibit } from '@/components/work/Exhibit';
import type { Loop, Still } from '@/lib/media';
import s from './WorkMosaic.module.css';

export type MosaicItem = {
  slug: string;
  name: string;
  kind: string;
  href: string;
  domain: string;
  /** The tile's own colours, taken from the client's site. */
  ground: string;
  ink: string;
  muted: string;
  tone: 'dark' | 'light';
  /** A wide tile shows the site in a browser; a narrow one shows it on a phone. */
  shape: 'wide' | 'narrow';
  loop: Loop;
  /** A wide tile's phone, over the corner of its browser. */
  phone?: Still;
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Selected work: each project on its own colours, with the site itself playing. The tiles alternate
 * wide and narrow, a browser beside a phone, and each one is a single link to its case study.
 * Nothing answers the pointer by moving; a tile's arrow fills and its name is underlined.
 */
export function WorkMosaic({ items, title = 'Selected work', allHref = '/work' }: { items: MosaicItem[]; title?: string; allHref?: string }) {
  return (
    <section id="selected-work" className={s.work} aria-labelledby="work-h" data-theme="dark">
      <div className={`container ${s.inner}`}>
        <div className={s.head}>
          <h2 id="work-h" className={s.title}>{title}</h2>
          <Link href={allHref} className={s.all}>All case studies<Arrow /></Link>
        </div>
        <ul className={s.grid}>
          {items.map((item) => (
            <li key={item.slug} className={s.cell} data-shape={item.shape}>
              <Exhibit className={s.exhibit}>
                <article
                  className={s.tile}
                  data-exhibit
                  data-tone={item.tone}
                  data-shape={item.shape}
                  style={{ ['--tile-ground' as string]: item.ground, ['--tile-ink' as string]: item.ink, ['--tile-muted' as string]: item.muted } as CSSProperties}
                >
                  <div className={s.text}>
                    <h3 className={s.name}>
                      <Link href={item.href} className={s.link}>{item.name}</Link>
                    </h3>
                    <p className={s.kind}>{item.kind}</p>
                  </div>
                  <span className={s.arrow} aria-hidden="true"><Arrow /></span>
                  <div className={s.media}>
                    {item.shape === 'wide' ? (
                      <>
                        <BrowserFrame domain={item.domain} className={s.browser}>
                          <LoopVideo loop={item.loop} />
                        </BrowserFrame>
                        {item.phone ? (
                          <PhoneFrame className={s.phone}>
                            <Picture media={item.phone} sizes="(min-width: 900px) 150px, 26vw" />
                          </PhoneFrame>
                        ) : null}
                      </>
                    ) : (
                      <PhoneFrame className={s.handset}>
                        <LoopVideo loop={item.loop} />
                      </PhoneFrame>
                    )}
                  </div>
                </article>
              </Exhibit>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
