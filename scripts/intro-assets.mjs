// The full-size plates come from the same originals used for the clinic.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const out = 'public/identity/intro';
const atlas = process.env.KINETIKARE_PLATES || 'C:/Work/kinetikare-physio-landing-page/public/images/conditions';
mkdirSync(out, { recursive: true });
for (const [key, asset] of Object.entries({
  shoulder: 'rotator-cuff-injuries-v2',
  hand: 'carpal-tunnel-syndrome-v3',
  spine: 'low-back-pain-v2',
  joint: 'frozen-shoulder-v3',
})) {
  await sharp(join(atlas, asset + '.webp')).resize(600, 600).webp({ quality: 94 }).toFile(join(out, key + '.webp'));
}

// The red hand wrap on the outside edge of the store's photograph.
await sharp('public/identity/techniques-1536.webp')
  .extract({ left: 1248, top: 0, width: 288, height: 1024 })
  .webp({ quality: 94 }).toFile(join(out, 'wrap.webp'));
