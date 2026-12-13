// Art for the front surfaces. The client's original condition illustrations
// sit alongside the project captures on a single texture for both renderers.
import path from 'node:path';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../../', import.meta.url));
const media = path.join(root, 'public/work-media');
const out = path.join(root, 'public/objects');
const temp = path.join(root, 'output/objects');
const tileWidth = 512;
const tileHeight = 512;
const source = name => sharp(path.join(media, name + '.webp'));
const spec = path.join(root, 'src/components/work/objects/stamp.json');
const { crop, sheetWidth, sheetHeight, angle } = JSON.parse(await readFile(spec, 'utf8'));
const sheet = source('travel-journal/stamps--desktop-2400');
const size = await sheet.metadata();
if (size.width !== sheetWidth || size.height !== sheetHeight) throw new Error('Check the new stamp positions');

// Crop at native resolution. Most design coordinates use a common 720px proof.
async function ink(name, x, y, w, h, left, top, width, proof = 720) {
  const image = source(name);
  const scale = (await image.metadata()).width / proof;
  const [lx, ty, rx, by] = [x, y, x + w, y + h].map(n => Math.round(n * scale));
  const input = await image.extract({ left: lx, top: ty, width: rx - lx, height: by - ty })
    .resize({ width }).png().toBuffer();
  return { input, top, left };
}

function rules(width, height, paths) {
  return {
    input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" fill="none">${paths}</svg>`),
    left: 0, top: 0,
  };
}

async function print(width, height, background, layers) {
  return sharp({ create: { width, height, channels: 3, background } })
    .composite(await Promise.all(layers)).removeAlpha().png().toBuffer();
}

// Frame the temple tower on the miniature. The underlying journal
// screenshot remains intact when the stamp returns to its original slot.
async function stamp() {
  const { left, top, width, height } = crop;
  const edge = 10;
  const flat = await sheet.extract({ left: left-edge, top: top-edge, width: width+2*edge, height: height+2*edge })
    .rotate(-angle, { background: '#fffdf7' }).png().toBuffer();
  const size = await sharp(flat).metadata();
  const paper = await sharp(flat).extract({ left: Math.round((size.width - width) / 2), top: Math.round((size.height - height) / 2), width, height })
    .png().toBuffer();
  const tower = await sharp(fileURLToPath(new URL('./illustrations/temple.webp', import.meta.url)))
    .resize(293, 371, { fit: 'cover' }).png().toBuffer();
  return sharp(paper).composite([{ input: tower, left: 14, top: 13 }]).png().toBuffer();
}

function artwork() {
  const folio = 'folio/home-hero--desktop-2400';
  return [
    stamp(),

    source('endorphins/book--phone-1170').png().toBuffer(),

    print(576, 800, '#edf5fa', [
      rules(576, 800, '<rect width="576" height="144" fill="#112e46"/>'),
      ink(folio, 5, 8, 76, 26, 141, 21, 294),
      ink(folio, 138, 31, 279, 34, 30, 179, 516),
      ink(folio, 138, 89, 330, 242, 21, 283, 534),
      ink(folio, 138, 334, 330, 49, 21, 678, 534),
    ]),

    // The phone capture includes the entire wrist. Its print and all the
    // other marks are part of one photograph. See dst2.hpp for the profile.
    source('techniques-combat/product--phone-1170')
      .extract({ left: 60, top: 424, width: 320, height: 520 }).png().toBuffer(),
  ];
}

await Promise.all([out, temp].map(dir => mkdir(dir, { recursive: true })));
const tiles = await Promise.all(artwork());
const layout = await Promise.all(tiles.map(async (source, index) => ({
  input: index === 1 || index === 3
    ? await sharp(source).resize(tileWidth - 4, tileHeight - 4, { fit: 'fill' })
      .extend({ left: 2, top: 2, bottom: 2, right: 2, extendWith: 'copy' }).png().toBuffer()
    : await sharp(source).resize(tileWidth, tileHeight, { fit: 'fill' }).png().toBuffer(),
  left: (index % 2) * tileWidth, top: Math.floor(index / 2) * tileHeight,
})));
// Keep a bleed around the four plates so their seams survive mipmapping.
const plates = ['rotator-cuff-injuries', 'low-back-pain', 'sciatica', 'carpal-tunnel-syndrome-v3'];
for (const [i, name] of plates.entries()) {
  const input = await sharp(fileURLToPath(new URL('./illustrations/' + name + '.webp', import.meta.url)))
    .resize(504, 504).extend({ top: 4, bottom: 4, left: 4, right: 4, extendWith: 'copy' }).png().toBuffer();
  layout.push({ input, left: 1024 + (i % 2) * 512, top: Math.floor(i / 2) * 512 });
}
const atlas = sharp({ create: { width: tileWidth * 4, height: tileHeight * 2, channels: 3, background: '#fff' } })
  .composite(layout).removeAlpha();
// Decode the same compressed master for the offline tracer as the WebGL texture.
const webp = await atlas.webp({ quality: 94, effort: 6, smartSubsample: true }).toBuffer();
const rgb = await sharp(webp).removeAlpha().raw().toBuffer();
if (rgb.length !== 2048 * 1024 * 3) throw new Error('Expected a 2048 × 1024 RGB atlas');
await writeFile(path.join(out, 'atlas.webp'), webp);
await writeFile(path.join(temp, 'atlas.rgb'), rgb);
console.log(`Study atlas: ${layout.length} prints, ${webp.length} bytes`);
