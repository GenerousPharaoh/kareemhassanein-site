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
  const shop = 'techniques-combat/product--desktop-2400';
  return [
    stamp(),

    source('endorphins/book--phone-1170').extract({ left: 0, top: 0, width: 1170, height: 2250 })
      .png().toBuffer(),

    print(576, 800, '#edf5fa', [
      rules(576, 800, '<rect width="576" height="144" fill="#112e46"/>'),
      ink(folio, 5, 8, 76, 26, 141, 21, 294),
      ink(folio, 138, 31, 279, 34, 30, 179, 516),
      ink(folio, 138, 89, 330, 242, 21, 283, 534),
      ink(folio, 138, 334, 330, 49, 21, 678, 534),
    ]),

    // The cuff patch, its woven border and the marks on the actual shop product.
    print(810, 600, '#1a1918', [
      rules(810, 600, `<rect x="43" y="44" width="724" height="512" rx="10" fill="#ffffff"/>
        <rect x="22" y="21" width="766" height="558" rx="17" stroke="#eee7d7" stroke-width="5" stroke-dasharray="16 8"/>`),
      ink(shop, 14, 26, 80, 19, 77, 111, 656),
      ink(shop, 62, 391, 121, 32, 104, 311, 602),
    ]),
  ];
}

await Promise.all([out, temp].map(dir => mkdir(dir, { recursive: true })));
const tiles = await Promise.all(artwork());
const layout = await Promise.all(tiles.map(async (source, index) => ({
  input: await sharp(source).resize(tileWidth, index === 3 ? 320 : tileHeight, { fit: 'fill' }).png().toBuffer(),
  left: (index % 2) * tileWidth, top: Math.floor(index / 2) * tileHeight,
})));
// Isolate the circular glove transfer and its wordmark from the actual
// product. The atlas holds pigment coverage, applied to the curved leather.
const glove = 'techniques-combat/product--desktop-2400';
const crest = await source(glove).extract({ left: 318, top: 675, width: 275, height: 294 })
  .resize(192, 192, { fit: 'fill' }).greyscale().linear(1.24, -49).png().toBuffer();
const wordmark = await source(glove).extract({ left: 39, top: 101, width: 273, height: 44 })
  .resize(320, 64, { fit: 'fill' }).greyscale().png().toBuffer();
layout.push({ input: crest, left: 512, top: 832 });
layout.push({ input: wordmark, left: 704, top: 832 });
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
