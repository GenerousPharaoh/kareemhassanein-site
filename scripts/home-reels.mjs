// node scripts/home-reels.mjs after npm run assets. The Folio clip in Selected work on the homepage.
// It is shot frame by frame and returns to its first frame, so it is only resized here.
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { SMOOTH } from './work-assets.mjs';

const ffmpeg = process.env.FFMPEG || createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json')('ffmpeg-static');
const out = 'public/identity/reels';
mkdirSync(out, { recursive: true });
const run = (...args) => execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

const name = 'shortlist', w = 468, h = 1012, file = join(out, name);
run('-i', `${SMOOTH}/folio/loops/shortlist--phone.mp4`, '-vf', `scale=${w}:${h}:flags=lanczos,setsar=1,format=yuv420p`,
  '-an', '-c:v', 'libx264', '-crf', '19', '-preset', 'slow', '-profile:v', 'high', '-movflags', '+faststart', file + '.mp4');
// The still must be the exact frame that replaces it after decoding.
run('-i', file + '.mp4', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '92', file + '.webp');
writeFileSync('src/content/home-reels.json', JSON.stringify({ [name]: { w, h, v: statSync(file + '.mp4').size } }, null, 2) + '\n');
console.log(name, statSync(file + '.mp4').size);
