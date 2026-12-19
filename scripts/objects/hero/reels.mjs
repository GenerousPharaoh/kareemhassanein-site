// The recordings on the homepage devices. Run from the repo root (FFMPEG may point at a binary).
// The Tax Relief Counsel and travel journal tablet edits come from scripts/home-reels.mjs.
// Pass a name to build one project, e.g. node scripts/objects/hero/reels.mjs endorphins
//
// Every take is shot frame by frame at the length it plays: 4.75 seconds at 60 frames a second (the store's
// own films run at 24). Nothing is sped up, slowed down or cut here, only resized, so movement stays even.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, statSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { ASSETS, SMOOTH } from '../../work-assets.mjs';

const out = 'public/objects/hero/reels';
await mkdir(out, { recursive: true });
const binary = process.env.FFMPEG || createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json')('ffmpeg-static');
const ffmpeg = (...args) => execFileSync(binary, ['-v', 'error', '-y', ...args], { windowsHide: true, maxBuffer: 64 * 1024 * 1024 });

// The tablet is drawn near 500 px wide on a laptop and up to 1000 on a large screen; phones near 140 to 275.
const SIZES = {
  desktop: [['', 896, 560, 0.85], ['-hd', 1440, 900, 1.6]],
  phone: [['', 390, 844, 0.5], ['-hd', 624, 1350, 1.1]],
};

const only = process.argv[2];
for (const [slug, device] of [
  ['kinetikare', 'desktop'], ['kinetikare', 'phone'], ['techniques-combat', 'desktop'],
  ['folio', 'desktop'], ['folio', 'phone'],
  ['endorphins', 'desktop'], ['travel-journal', 'phone'],
]) {
  if (only && only !== slug) continue;
  // A case shot again later names its own folder (heroRoot in scripts/work-assets.mjs).
  const take = `${ASSETS[slug].heroRoot ?? SMOOTH}/${ASSETS[slug].dir}/loops/hero--${device}.mp4`;
  if (!existsSync(take)) { console.log('MISSING', take); continue; }
  for (const [suffix, w, h, budget] of SIZES[device]) {
    const path = `${out}/${slug}${device === 'phone' ? '-phone' : ''}${suffix}`;
    // Raise the compression one step at a time until the file fits; line art and text usually fit at once.
    for (let crf = suffix ? 20 : 19; crf <= 32; crf++) {
      ffmpeg('-i', take, '-vf', `scale=${w}:${h}:flags=lanczos,setsar=1,format=yuv420p`, '-an', '-c:v', 'libx264',
        '-preset', 'slow', '-crf', String(crf), '-g', '120', '-profile:v', 'high',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', path + '.mp4');
      if (statSync(path + '.mp4').size <= budget * 1e6) { console.log(path, 'crf', crf, (statSync(path + '.mp4').size / 1e6).toFixed(2) + ' MB'); break; }
      if (crf === 32) console.log(path, 'OVER BUDGET', (statSync(path + '.mp4').size / 1e6).toFixed(2) + ' MB');
    }
    // The poster is the exact opening frame, including during reduced motion.
    const poster = ffmpeg('-i', path + '.mp4', '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', 'pipe:1');
    await sharp(poster).webp({ quality: 92, smartSubsample: true }).toFile(path + '.webp');
  }
}

await import('../../home-previews.mjs');
