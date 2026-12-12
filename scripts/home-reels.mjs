// node scripts/home-reels.mjs after npm run assets. Keep the original demonstrations
// for the case studies. These cuts are for the smaller displays on the homepage.
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { CAPTURES } from './work-assets.mjs';

const ffmpeg = process.env.FFMPEG || createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json')('ffmpeg-static');
const out = 'public/identity/reels';
mkdirSync(out, { recursive: true });
const clips = {};
const run = (...args) => execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

function encode(name, w, h, inputs, graph, crf) {
  const file = join(out, name);
  run(...inputs, '-filter_complex', graph, '-map', '[out]', '-an', '-c:v', 'libx264',
    '-crf', String(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file + '.mp4');
  // The still must be the exact composition that replaces it after decoding.
  run('-i', file + '.mp4', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '92', file + '.webp');
  clips[name] = { w, h, v: statSync(file + '.mp4').size };
  console.log(name, clips[name]);
}

// The captures are 30 fps. Show every frame at 24 fps, easing into both turns.
// Store both directions so the player never seeks or reverses in JavaScript.
function pendulum(name, path, w, h, start, end, crf) {
  const last = end - start - 1;
  const clock = `N+7*(1-exp(-N/5))+7*exp((N-${last})/5)`;
  const graph =
    `[0:v]trim=start_frame=${start}:end_frame=${end},scale=${w}:${h}:flags=lanczos,setsar=1,` +
    `settb=AVTB,setpts='(${clock})/(24*TB)',fps=24,split[front][tail];` +
    '[tail]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[back];' +
    '[front][back]concat=n=2:v=1:a=0[out]';
  encode(name, w, h, ['-i', join(CAPTURES, path)], graph, crf);
}

pendulum('atlas', 'kinetikare/loops/hero-drift--desktop.mp4', 1280, 800, 0, 240, 22);
pendulum('atlas-phone', 'kinetikare/loops/hero-drift--phone.mp4', 624, 1350, 0, 240, 22);
// Stay inside the continuous take, between the cuts in the two outer panels.
pendulum('shop', 'techniques/loops/film-strip--desktop.mp4', 960, 600, 63, 156, 23);

// Push the detail for the top match over the shortlist, then pop back.
// Leave each view still long enough to read. No dissolve between type layers.
const screens = ['home-hero', 'role'].flatMap(key => [
  '-loop', '1', '-framerate', '30', '-t', '12', '-i', `public/work-media/folio/${key}--phone-780.webp`,
]);
const open = '(1-cos(PI*clip((t-4)/0.9,0,1)))/2';
const close = '(1-cos(PI*clip((t-9.3)/0.9,0,1)))/2';
const slide = `(${open}-${close})`;
encode('shortlist', 468, 1012, screens,
  'color=black:s=468x1012:r=30:d=12[base];' +
  '[0:v]scale=468:1012:flags=lanczos,setsar=1[list];[1:v]scale=468:1012:flags=lanczos,setsar=1[role];' +
  `[base][list]overlay=x='-W*0.24*${slide}'[behind];` +
  `[behind][role]overlay=x='W*(1-${slide})'[out]`, 18);

writeFileSync('src/content/home-reels.json', JSON.stringify(clips, null, 2) + '\n');
