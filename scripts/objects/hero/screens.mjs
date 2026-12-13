// Export six continuous page strips for the homepage. These are the public
// captures and the same fictional light Folio session as the case study.
// Each strip is sampled at the two sizes a tilted tablet needs.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ASSETS, CAPTURES } from '../../work-assets.mjs';

const source = ASSETS['tax-relief-counsel'].captureRoot;
const out = 'public/objects/hero/screens';
await mkdir(out, { recursive: true });

const strips = [
  ['kinetikare', join(CAPTURES, 'kinetikare/stills/home-full--desktop.png'), 0, 1674],
  ['techniques-combat', join(source, 'screens/collection.png'), 40, 1305],
  ['endorphins', join(source, 'screens/physiotherapy.png'), 0, 1730],
  ['folio', join(ASSETS.folio.captureRoot, 'folio/stills/light/home-hero--desktop.png'), 0, 1800],
  ['travel-journal', join(source, 'screens/travels.png'), 0, 1040],
];

for (const width of [640, 1280]) {
  const exportPage = async (name, image) => {
    const { height, size } = await image.webp({ quality: 89, effort: 5, smartSubsample: true })
      .toFile(join(out, name + '-' + width + '.webp'));
    console.log(name, width, height, size);
  };

  for (const [name, file, top, height] of strips) {
    const pixelWidth = (await sharp(file).metadata()).width;
    await exportPage(name, sharp(file).extract({ left: 0, top, width: pixelWidth, height }).resize(width));
  }

  // These consecutive sections meet precisely at the first viewport edge.
  const capture = name => sharp(join(source, 'trc/stills/home-' + name + '--desktop.png'));
  const height = width * 5 / 8;
  const opening = await capture('hero').resize(width).png().toBuffer();
  const directory = await capture('practice').extract({left: 0, top: 0, width: 2880, height: 1440})
    .resize(width).png().toBuffer();
  await exportPage('tax-relief-counsel', sharp({create: {width, height: height + width / 2, channels: 3, background: '#fff'}})
    .composite([{input: opening, left: 0, top: 0}, {input: directory, left: 0, top: height}]));
}
