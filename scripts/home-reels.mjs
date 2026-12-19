// The site recordings under Selected work and the two case headers share the same
// one-way edits. Run after scripts/objects/hero/reels.mjs. Journal screens are
// captured from the existing travel build by scripts/journal-screens.mjs.
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import compact from '../src/content/hero-sizes.json' with { type: 'json' };
import { SMOOTH, FRESH } from './work-assets.mjs';

const ffmpeg = process.env.FFMPEG || createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json')('ffmpeg-static');
const out = 'public/identity/reels';
const journal = 'public/identity/journal';
const inputs = process.env.JOURNAL_CAPTURES || 'output/qa';
const take = (name) => inputs + '/dd-' + name + '.png';
const firm = (name) => FRESH + '/trc/stills/' + name + '.png';
const run = (...args) => execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args],
  { windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
for (const dir of [out, journal]) mkdirSync(dir, { recursive: true });

const manifest = {};
// Source clips are 60fps. Match the colour, dimensions and timebase of the
// screenshots before the short page changes. End on a readable screen.
function film(path, w, h, shots, quality = 20) {
  const args = [], graph = [];
  const overlap = .4;
  let duration = 0;
  shots.forEach(([source, seconds, colour], i) => {
    const movie = source.endsWith('.mp4');
    args.push('-threads', '2', '-i', source);
    const scale = colour
      ? 'scale=' + w + ':-2,pad=' + w + ':' + h + ':0:(oh-ih)/2:' + colour
      : 'scale=' + w + ':' + h + ':flags=lanczos:out_color_matrix=bt709';
    const extend = movie ? '' : ',tpad=stop_mode=clone:stop_duration=' + seconds;
    graph.push('[' + i + ':v]' + scale + ',setsar=1,format=yuv444p,fps=60' + extend +
      ',trim=end_frame=' + Math.round(seconds * 60) + ',settb=1/60,setpts=N[v' + i + ']');
    if (i) {
      duration -= overlap;
      const previous = i === 1 ? 'v0' : 'join' + (i - 1);
      graph.push('[' + previous + '][v' + i + ']xfade=transition=smoothleft:duration=' + overlap +
        ':offset=' + duration.toFixed(3) + '[join' + i + ']');
    }
    duration += seconds;
  });
  const end = shots.length === 1 ? 'v0' : 'join' + (shots.length - 1);
  graph.push('[' + end + ']format=yuv420p[final]');
  run(...args, '-filter_complex_threads', '2', '-filter_complex', graph.join(';'), '-map', '[final]',
    '-an', '-c:v', 'libx264', '-threads', '4', '-crf', String(quality), '-preset', 'medium',
    '-g', '120', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-movflags', '+faststart', path + '.mp4');
  run('-i', path + '.mp4', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '92', path + '.webp');
  const v = statSync(path + '.mp4').size;
  console.log(path, v);
  if (path.startsWith(out + '/')) manifest[path.slice(out.length + 1)] = { w, h, v };
}

const journalOnly = process.argv.includes('--journal');
const decoder = FRESH + '/trc/loops/decoder--desktop.mp4';
const opening = firm('home-hero--desktop');
const compactOnly = process.argv.includes('--compact');
const sizes = compact.tablet.map(w => ['-' + w, w, w * 5 / 8, 15]);
if (!compactOnly) sizes.push(['', 896, 560, 21], ['-hd', 1440, 900, 21]);
for (const [suffix, w, h, quality] of sizes) {
  const tablet = (name, shots) => film('public/objects/hero/reels/' + name + suffix, w, h, shots, quality);
  if (!journalOnly) tablet('tax-relief-counsel', [[opening, 1.8], [decoder, 3.35, '0x11273c']]);
  tablet('travel-journal', [[take('couple'), 2], [take('postcard'), 1.8], [take('Peru'), 1.75]]);
}
if (compactOnly) {
  await import('./home-previews.mjs');
  process.exit(0);
}
if (!journalOnly) {
  film(out + '/firm', 1440, 900, [[opening, 2.25], [firm('guides--desktop'), 2.5],
    [decoder, 3.7, '0x11273c'], [firm('consult--desktop'), 2.5]], 21);
  film(out + '/firm-phone', 468, 1012, ['home-hero', 'foreign-top', 'home-decoder', 'consult']
    .map(name => [firm(name + '--phone'), 2.3]));
  film(out + '/shortlist', 468, 1012, [[SMOOTH + '/folio/loops/shortlist--phone.mp4', 4.85]], 19);
  film(out + '/chapter', 1280, 800, [[SMOOTH + '/travel/loops/hero--desktop.mp4', 4.75]], 22);
  writeFileSync('src/content/home-reels.json', JSON.stringify(manifest, null, 2) + '\n');
}

const portrait = 'C:/Work/daria-travel-site/public/photos/couple-wine-terrace.avif';
await sharp(portrait).resize(720).webp({ quality: 87, smartSubsample: true }).toFile(journal + '/terrace.webp');
for (const [capture, asset] of [
  ['postcard', 'postcard--desktop'], ['Peru', 'peru--desktop'], ['Portugal', 'portugal--desktop'],
  ['plans', 'club--desktop'], ['phonePeru', 'peru--phone'],
]) {
  for (const w of asset.endsWith('--phone') ? [390, 585] : [640, 1280, 2160]) {
    const img = sharp(take(capture)).resize(w);
    const path = journal + '/' + asset + '-' + w;
    await img.clone().webp({ quality: 88, smartSubsample: true }).toFile(path + '.webp');
    await img.avif({ quality: 62, effort: 3 }).toFile(path + '.avif');
  }
}

await import('./home-previews.mjs');
