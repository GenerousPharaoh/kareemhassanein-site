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

// Play the clinic's own 24 poses in lockstep with the paused hero clock.
// Four frames per row keeps both dimensions inside a 4096px texture.
const shoulder = join(atlas, '..', 'biomechanics/shoulder-glide-2026-11-v4');
for (const width of [512, 800]) {
  const height = width * 9 / 16;
  const frames = [];
  for (let i = 0; i < 24; i++) {
    const src = join(shoulder, 'frame-' + String(i).padStart(2, '0') + '.webp');
    const input = await sharp(src).resize(width, height).png().toBuffer();
    frames.push({ input, left: (i % 4) * width, top: Math.floor(i / 4) * height });
  }
  await sharp({ create: {
    width: 4 * width, height: 6 * height, channels: 3, background: '#f5ebd6',
  } }).composite(frames).webp({ quality: 83, effort: 5 }).toFile(join(out, 'shoulder-motion-' + width + '.webp'));
}
