// Run after the model and poster exporters. These are display-size encodes of
// the existing renders. The active hero still uses its full-resolution poster.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import sharp from 'sharp';

const root = 'public/objects';
const out = root + '/previews';
await mkdir(out, { recursive: true });
for (const slug of ['kinetikare', 'techniques-combat', 'tax-relief-counsel', 'folio', 'endorphins', 'travel-journal']) {
  const hero = slug === 'techniques-combat' ? slug : 'hero/' + slug;
  await sharp(root + '/' + hero + '.webp').resize(320).webp({ quality: 86, effort: 6 })
    .toFile(out + '/' + slug + '.webp');
  // Three links start on a different pose from the homepage artwork.
  if (['kinetikare', 'endorphins', 'travel-journal'].includes(slug)) {
    await sharp(root + '/' + slug + '.webp').resize(320).webp({ quality: 90, effort: 6 })
      .toFile(out + '/' + slug + '-index.webp');
  }
}

// Keep the vertex, material and index data from the original scene. Each
// transition only needs one model and its region of the shared print.
const glb = await readFile(root + '/scene.glb');
const length = glb.readUInt32LE(12);
const { nodes, bufferViews, materials, scenes } = JSON.parse(glb.toString('utf8', 20, 20 + length));
const rig = scenes[0].extras;
for (const [slug, name, tile, left, top, width] of [
  ['techniques-combat', 'glove', 3, 512, 512, 512],
  ['kinetikare', 'kinetikare', 4, 1024, 0, 1024],
  ['endorphins', 'endorphins', 1, 512, 0, 512],
  ['travel-journal', 'travel-journal', 0, 0, 0, 512],
]) {
  const part = nodes.find(node => node.name === slug);
  const views = [part.extras.vertices, part.extras.indices].map(i => bufferViews[i]);
  const bytes = views.map(view => {
    const offset = 28 + length + view.byteOffset;
    return glb.subarray(offset, offset + view.byteLength);
  });
  for (let i = 0; i < bytes[0].length; i += views[0].byteStride) {
    const index = bytes[0].readUInt16LE(i + part.extras.materialByteOffset);
    const m = materials[index].extras;
    if (m.tile >= 0 && m.tile !== tile) throw new Error('Unexpected print for ' + slug);
    if (m.grain > .06 && name !== 'glove') throw new Error('Missing grain map for ' + slug);
  }
  const print = [2048 / width, 1024 / width, -left / width, -top / width];
  const header = Buffer.from(JSON.stringify({
    scenes: [{ extras: { ...rig, print } }], materials,
    nodes: [{ ...part, mesh: 0, extras: { ...part.extras, vertices: 0, indices: 1 } }],
    bufferViews: views.map((view, i) => ({ ...view, byteOffset: i ? bytes[0].length : 0 })),
  }));
  const size = Buffer.alloc(4);
  size.writeUInt32LE(header.length);
  await writeFile(out + '/' + name + '.mesh', gzipSync(Buffer.concat([size, header, ...bytes]), { level: 9 }));
  await sharp(root + '/atlas.webp').extract({ left, top, width, height: width })
    .webp(width === 512 ? { lossless: true, effort: 6 } : { quality: 95, effort: 6, smartSubsample: true })
    .toFile(out + '/' + name + '-print.webp');
}

// The preview layer is downloaded in the browser's native lazy-load margin.
// The full photograph and exact recording poster replace it on approach.
for (const [id, source, width] of [
  ['techniques', 'identity/techniques-1536', 336],
  ['folio', 'identity/folio-1536', 336],
  ['techniques-screen', 'work-media/techniques-combat/hero-film--desktop-poster', 260],
  ['folio-screen', 'identity/reels/shortlist', 152],
]) {
  await sharp('public/' + source + '.webp').resize(width).webp({ quality: 78, effort: 6 })
    .toFile('public/identity/' + id + '-preview.webp');
}
