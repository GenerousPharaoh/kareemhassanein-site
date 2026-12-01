import type { CSSProperties } from 'react';
import { Picture } from '@/components/media/Picture';
import { PhoneFrame } from '@/components/media/Frames';
import { baStill, still } from '@/lib/media';
import s from './Process.module.css';

const frames = [
  { image: baStill('endorphins/old-services--desktop', ''), caption: 'Original services page' },
  { image: still('endorphins/menu--desktop', ''), caption: 'Services grouped by discipline' },
  { image: still('endorphins/home-hero--desktop', ''), caption: 'Redesigned site on desktop and phone' },
  { image: still('endorphins/book--desktop', ''), caption: 'Booking connected to Jane' },
];

const phone = still('endorphins/home-hero--phone', '');
const mobileMenu = still('endorphins/menu--phone', '');
const desktopSizes = '(min-width: 1696px) 770px, (min-width: 900px) 45vw, calc(100vw - 40px)';

function MenuCapture() {
  const menu = frames[1].image;
  const mobileSizes = '(max-width: 480px) calc(100vw - 40px)';
  const srcSet = (format: 'avif' | 'webp', image: typeof menu) =>
    image.widths.map(width => `${image.src}-${width}.${format} ${width}w`).join(', ');
  return (
    <picture className={s.capture}>
      <source media="(max-width: 480px)" type="image/avif" srcSet={srcSet('avif', mobileMenu)} sizes={mobileSizes} />
      <source media="(max-width: 480px)" type="image/webp" srcSet={srcSet('webp', mobileMenu)} sizes={mobileSizes} />
      <source type="image/avif" srcSet={srcSet('avif', menu)} sizes={desktopSizes} />
      <img src={`${menu.src}-960.webp`} srcSet={srcSet('webp', menu)} sizes={desktopSizes} width={menu.w} height={menu.h} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}

export function ProcessPreview() {
  return (
    <div className={s.preview} role="img" aria-label="The Endorphins project, from the original services page to the redesigned site and online appointment booking">
      <div className={s.aperture} aria-hidden="true">
        {frames.map(({image, caption}, i) => (
          <div key={image.src} className={s.shot} data-process-shot data-caption={caption} style={{'--shot': i} as CSSProperties}>
            {i === 1 ? <MenuCapture /> : <Picture media={image} sizes={desktopSizes} className={s.capture} />}
            {i === 2 ? (
              <div className={s.phone} data-process-phone>
                <PhoneFrame><Picture media={phone} sizes="(min-width: 1200px) 104px, (min-width: 900px) 9vw, 21vw" /></PhoneFrame>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <p className={s.caption} data-process-caption aria-hidden="true">{frames[0].caption}</p>
    </div>
  );
}
