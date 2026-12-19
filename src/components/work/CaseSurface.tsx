import type { CSSProperties } from 'react';
import covers from '@/content/case-previews.json';
import type { CaseStudy } from '@/content/cases';
import { BrowserFrame, PhoneFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { Plate } from '@/components/media/Plate';
import { isWindow, LIVE_PHONE_SIZES } from './layout';
import { toneOf } from './palette';
import { coverPhone } from './cover';
import styles from './CaseSurface.module.css';

type Props = { c: CaseStudy; preview?: boolean };

// The browser sits in 58% of the preview's padded grid on desktop.
const PREVIEW_DESKTOP = '(min-width: 1696px) 758px, (min-width: 960px) calc(47vw - 40px), (min-width: 900px) calc(86vw - 60px), calc(86vw - 43px)';
const PREVIEW_PHONE = '(min-width: 1696px) 184px, (min-width: 960px) max(99px, calc(11vw - 8px)), (min-width: 510px) calc(21vw - 11px), 99px';

/** The same composition in a case header and its incoming preview. A linked preview is still. */
export function CaseSurface({ c, preview = false }: Props) {
  const live = isWindow(c.hero);
  const phone = coverPhone(c);
  const cover = covers[c.slug as keyof typeof covers];
  const frame = !preview && cover ? {
    '--cover-desktop': `url(${cover.desktop})`,
    '--cover-phone': `url(${cover.phone})`,
  } as CSSProperties : undefined;
  return <div className={styles.surface} data-tone={toneOf(c.palette)} style={frame}>
    {live ? <div className={styles.live}>
      <BrowserFrame domain={c.domain}>
        {preview ? (
          // The loop's own first frame keeps the handoff tied to the actual incoming screen.
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.poster} src={`${c.hero.poster}?v=${c.hero.v}`} alt="" width={c.hero.w} height={c.hero.h} loading="lazy" decoding="async" />
        ) : <LoopVideo loop={c.hero} className={styles.liveLoop} priority />}
      </BrowserFrame>
      <PhoneFrame className={styles.livePhone}>
        <Picture media={phone} sizes={preview ? PREVIEW_PHONE : LIVE_PHONE_SIZES} priority={!preview} />
      </PhoneFrame>
    </div> : <Plate desktop={c.plate.desktop} phone={phone} domain={c.domain} priority={!preview}
      desktopSizes={preview ? PREVIEW_DESKTOP : undefined} phoneSizes={preview ? PREVIEW_PHONE : undefined} />}
  </div>;
}
