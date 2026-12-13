import fs from 'node:fs/promises';
import sharp from 'sharp';

const width = Number(process.argv[2] || 750);
const out = 'public/objects/';
async function texture(name, width, height, channels = 3) {
  const raw = { width, height, channels };
  return sharp(await fs.readFile('output/objects/' + name + (channels === 4 ? '.rgba' : '.rgb')), { raw });
}
const file = await fs.readFile(out + 'scene.glb');
const model = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
for (const { name, mesh } of model.nodes) {
  if (mesh === undefined) continue;
  const plate = await texture(name, width, Math.round(width / model.scenes[0].extras.aspect), 4);
  const matched = name === 'techniques-combat' || name === 'endorphins';
  await plate.webp({ quality: matched ? 96 : 92, effort: matched ? 6 : 5, smartSubsample: true }).toFile(out + name + '.webp');
}
await (await texture('grain', 384, 384)).webp({ quality: 91, effort: 5 }).toFile(out + 'grain.webp');
await (await texture('studio', 256, 512)).png({ compressionLevel: 9 }).toFile(out + 'studio.png');
