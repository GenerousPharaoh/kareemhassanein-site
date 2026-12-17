import { detailScale } from './viewport';
import { angle } from './stamp.json';

// Centre and extent in the actual first frame. Measure the image, since the
// browser bar and phone bezel both sit outside the capture.
function detail(slug: string, image: DOMRect) {
  const { left, top, width, height } = image;
  function mark(x: number, y: number, w: number, h: number, modelHeight: number, turn = 0) {
    return { x: left + x * width, y: top + y * height, w: w * width, h: h * height, modelHeight, turn };
  }
  switch (slug) {
    case 'techniques-combat':
      // dst2.hpp projects the uncropped left glove around (220, 684).
      return mark(220 / 1170, 684 / 2532, 320 / 1170, 520 / 2532, detailScale);
    case 'travel-journal':
      return mark(568 / 720, 1058 / 1558, 193 / 720, 260 / 1558, detailScale, angle);
    case 'endorphins':
      return mark(.5, .5, 1, 1, .97385 * detailScale);
    case 'tax-relief-counsel':
      // The homepage's foreign accounts link features the same globe.
      return mark(143 / 1440, 823 / 900, 100 / 1440, 100 / 900, .706);
    case 'folio':
      // The first blue listing in the open folder and the Today view.
      return mark(605 / 1440, 324 / 900, 640 / 1440, 274 / 900, .28);
    case 'kinetikare':
      // The shader places all four prints in 1600 x 1000 poster coordinates.
      return mark(.5, .5, 1, 1, 1.25 * height / width);
  }
}

export type Frame = NonNullable<Awaited<ReturnType<typeof landingFrame>>>;

export async function landingFrame(slug: string) {
  const hero = document.querySelector<HTMLElement>('[data-case-hero]');
  if (hero?.dataset.casePreview !== slug) return;
  const phone = hero.querySelector<HTMLElement>('[data-phone-frame]');
  const browser = hero.querySelector<HTMLElement>('[data-browser-frame]');
  if (!phone || !browser) return;
  const handheld = ['endorphins', 'techniques-combat', 'travel-journal'].includes(slug);
  const device = handheld ? phone : browser;
  const companion = handheld ? browser : phone;
  const image = device.querySelector('img');
  if (!image) return;

  // Decode only the two first-screen captures while the object is turning.
  // The rest of the case stays at its normal scroll position and priority.
  let timer = 0;
  await Promise.race([
    Promise.all([image, companion.querySelector('img')].map(img => img?.decode().catch(() => {}))),
    new Promise<void>(done => { timer = window.setTimeout(done, 400); }),
  ]);
  window.clearTimeout(timer);
  if (!image.isConnected || !image.naturalWidth || location.pathname !== '/work/' + slug) return;
  const focus = detail(slug, image.getBoundingClientRect());
  if (!focus?.h || focus.y > innerHeight || focus.y < 0) return;
  const rect = device.getBoundingClientRect();
  const ground = getComputedStyle(hero).getPropertyValue('--case-ground');
  return { device, companion, rect, ground, ...focus };
}
