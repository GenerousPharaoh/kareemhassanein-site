import Link from 'next/link';
import type { CSSProperties } from 'react';
import { BrowserFrame, PhoneFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import type { Palette } from '@/content/cases';
import type { Loop, Still } from '@/lib/media';
import { paletteVars } from '@/lib/palette';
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

type FeaturedItem = Pick<MosaicItem, 'slug' | 'name' | 'kind' | 'domain' | 'loop'> & {
  intro: string;
  palette: Palette;
  phone: Still;
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function WorkMosaic({ feature, items }: { feature: FeaturedItem; items: MosaicItem[] }) {
  return (
    <section id="selected-work" className={s.work} aria-labelledby="work-h" data-theme="dark">
      <div className={`container ${s.inner}`}>
        <div className={s.head}>
          <h2 id="work-h" className={s.title}>Selected work</h2>
          <Link href="/work" className={s.all}>All case studies<Arrow /></Link>
        </div>
        <article className={s.feature} style={paletteVars(feature.palette)} data-case-card>
          <div className={s.featureMedia} data-case-preview={feature.slug}>
            <BrowserFrame domain={feature.domain} className={s.featureBrowser}>
              <LoopVideo loop={feature.loop} />
            </BrowserFrame>
            <PhoneFrame className={s.featurePhone}>
              <Picture media={feature.phone} sizes="(min-width: 1400px) 208px, (min-width: 760px) 16vw, 27vw" />
            </PhoneFrame>
          </div>
          <div className={s.featureCaption}>
            <div className={s.featureLabel}>
              <p>{feature.kind}</p>
              <h3 className={s.featureName}>
                <Link href={`/work/${feature.slug}`} className={s.link}>{feature.name}</Link>
              </h3>
            </div>
            <p className={s.featureIntro}>{feature.intro}</p>
            <span className={s.featureArrow} aria-hidden="true"><Arrow /></span>
          </div>
        </article>
        <ul className={s.grid}>
          {items.map((item) => (
            <li key={item.slug} className={s.cell} data-shape={item.shape}>
              <div className={s.exhibit}>
                <article
                  className={s.tile}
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
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
