import { getLenis } from '@/components/site/SmoothScroll';
import { crop, sheetHeight, sheetWidth } from './stamp.json';

type Frame = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;

function region(box: DOMRect, x: number, y: number, w: number, h: number): Frame {
  return {
    left: box.left + box.width * x,
    top: box.top + box.height * y,
    width: box.width * w,
    height: box.height * h,
  };
}

/** Only the five objects use these targets. The cards, direct visits and
 * gallery anchors retain their usual scroll and focus behaviour. */
export async function landingFrame(slug: string): Promise<Frame | null> {
  const hero = document.querySelector<HTMLElement>('[data-case-hero]');
  if (hero?.dataset.casePreview !== slug) return null;
  if (slug === 'kinetikare' || slug === 'folio') {
    const poster = hero.querySelector<HTMLImageElement>('[data-browser-frame] img');
    const frame = poster?.getBoundingClientRect();
    if (!frame?.width) return null;
    // The Folio folder leads to the top role in the matching demonstration.
    return slug === 'folio' ? region(frame, 286 / 1440, 186 / 900, 640 / 1440, 464 / 900) : frame;
  }

  const gallery = document.getElementById('case-screens');
  const filename = slug === 'travel-journal' ? 'stamps--desktop'
    : slug === 'techniques-combat' ? 'product--desktop' : 'book--phone';
  const link = gallery?.querySelector<HTMLAnchorElement>(`a[data-zoom$="/${slug}/${filename}"]`);
  const sheet = link?.querySelector('img');
  if (!gallery || !link || !sheet) return null;

  // The travel and store features have a phone/desktop switch on small
  // screens. The booking screen lives in a horizontally scrollable strip.
  if (slug === 'endorphins') {
    const item = link.closest('li');
    const strip = item?.parentElement;
    if (strip && item && strip.scrollWidth > strip.clientWidth) {
      const x = item.getBoundingClientRect().left - strip.getBoundingClientRect().left;
      strip.scrollBy({ left: x, behavior: 'instant' });
    }
  } else {
    const desktop = gallery.querySelector<HTMLInputElement>('input[name="case-device"][value="desktop"]');
    if (desktop) desktop.checked = true;
  }

  sheet.loading = 'eager';
  const box = sheet.getBoundingClientRect();
  if (!box.width || !box.height) return null;
  const y = window.scrollY + box.top + (box.height - window.innerHeight) / 2;
  const lenis = getLenis();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(y, { immediate: true, force: true });
  } else {
    window.scrollTo({ top: y, behavior: 'instant' });
  }
  link.focus({ preventScroll: true });

  let timeout = 0;
  await Promise.race([
    sheet.decode().catch(() => {}),
    new Promise<void>(done => { timeout = window.setTimeout(done, 240); }),
  ]);
  window.clearTimeout(timeout);
  if (!sheet.isConnected || location.pathname !== `/work/${slug}`) return null;
  const target = sheet.getBoundingClientRect();
  if (!target.width || !target.height) return null;
  if (slug === 'endorphins') return target;
  if (slug === 'techniques-combat') {
    // The left glove in the store's 960 x 600 product photograph.
    return region(target, 50 / 960, 186 / 600, 267 / 960, 414 / 600);
  }
  return region(target, crop.left / sheetWidth, crop.top / sheetHeight,
    crop.width / sheetWidth, crop.height / sheetHeight);
}
