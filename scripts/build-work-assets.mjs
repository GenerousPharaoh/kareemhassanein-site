// Turns the selected captures into responsive AVIF/WebP stills, copies the loops and
// their posters, and writes src/content/media.generated.ts with every size.
// Usage: npm run assets            (all cases)
//        npm run assets -- physiomax   (one case)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { ASSETS, CAPTURES } from './work-assets.mjs';

// FFmpeg comes with the capture tools, which live beside the captures (outside the repository).
const ffmpeg = createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json')('ffmpeg-static');

/** Length of a recording in seconds, read from FFmpeg's own report. */
function seconds(file) {
  try {
    execFileSync(ffmpeg, ['-hide_banner', '-i', file], { stdio: 'pipe' });
  } catch (error) {
    const m = String(error.stderr).match(/Duration: (\d+):(\d+):([\d.]+)/);
    if (m) return +m[1] * 3600 + +m[2] * 60 + +m[3];
  }
  return 0;
}

/**
 * A recording that repeats must not cut from its last frame back to its first: that jump, every few
 * seconds, reads as the picture flickering. The opening half second is moved to the end and dissolved
 * over the tail, so the last frame leads straight into the first one.
 */
const SEAM = 0.5;
function seamless(input, output, maxBytes) {
  const d = seconds(input);
  if (d < SEAM * 5) return false;
  const offset = (d - 2 * SEAM - 0.07).toFixed(3);
  const graph =
    `[0:v]fps=30,split[a][b];[a]trim=start=${SEAM},setpts=PTS-STARTPTS[main];[b]trim=end=${SEAM},setpts=PTS-STARTPTS[head];` +
    `[main][head]xfade=transition=fade:duration=${SEAM}:offset=${offset},format=yuv420p[out]`;
  for (let crf = 24; crf <= 34; crf += 2) {
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', input, '-filter_complex', graph, '-map', '[out]', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-movflags', '+faststart', '-an', output]);
    if (fs.statSync(output).size <= maxBytes) break;
  }
  return true;
}

/**
 * A recording that plays once (a site's opening, a drawing that draws itself) starts from a blank or
 * covered screen and ends on the finished page, and its still is the finished page. Started as it is,
 * it cuts from that page to its first frame. Here the finished frame is held for a moment at the start
 * and dissolved into the opening, so playback begins on exactly what the still shows.
 */
const LEAD_HOLD = 0.35;
const LEAD_FADE = 0.45;
function ledIn(input, output, maxBytes) {
  if (seconds(input) < 1.5) return false;
  const last = path.join(os.tmpdir(), `kh-last-${process.pid}.png`);
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-sseof', '-0.08', '-i', input, '-update', '1', '-frames:v', '1', last]);
  const graph =
    `[0:v]fps=60,format=yuv420p,setsar=1[still];[1:v]fps=60,format=yuv420p,setsar=1[main];` +
    `[still][main]xfade=transition=fade:duration=${LEAD_FADE}:offset=${LEAD_HOLD},format=yuv420p[out]`;
  for (let crf = 22; crf <= 34; crf += 2) {
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', '60', '-t', String(LEAD_HOLD + LEAD_FADE), '-i', last, '-i', input, '-filter_complex', graph, '-map', '[out]', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-movflags', '+faststart', '-an', output]);
    if (fs.statSync(output).size <= maxBytes) break;
  }
  fs.unlinkSync(last);
  return true;
}

/** The first frame of a recording, as a JPEG buffer. */
function firstFrame(file) {
  const tmp = path.join(os.tmpdir(), `kh-poster-${process.pid}.jpg`);
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', file, '-frames:v', '1', '-q:v', '2', tmp]);
  const buf = fs.readFileSync(tmp);
  fs.unlinkSync(tmp);
  return buf;
}
import { buildWallAssets } from './build-wall-assets.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT = path.join(ROOT, 'public', 'work-media');
const GEN = path.join(ROOT, 'src', 'content', 'media.generated.ts');
const onlyArg = process.argv.slice(2).find((a) => !a.startsWith('--'));
const only = onlyArg;
const onlyLoopsArg = process.argv.slice(2).find((a) => a.startsWith('--only-loop='));
const onlyLoops = onlyLoopsArg ? new Set(onlyLoopsArg.slice('--only-loop='.length).split(',').filter(Boolean)) : null;

const DESKTOP_W = [960, 1600, 2400];
const PHONE_W = [390, 780, 1170];
const BA_DESKTOP_W = [800, 1600];
const BA_PHONE_W = [390, 780];

const existing = fs.existsSync(GEN) ? JSON.parse((fs.readFileSync(GEN, 'utf8').match(/\/\*DATA(.*)DATA\*\//s) || [, '{}'])[1]) : {};
const data = { stills: existing.stills || {}, ba: existing.ba || {}, loops: existing.loops || {} };

// An existing export can briefly be locked on Windows while it is replaced.
async function writeWithRetry(write) {
  for (let attempt = 0; ; attempt++) {
    try { return await write(); } catch (error) {
      const busy = ['EBUSY', 'EPERM', 'EACCES', 'UNKNOWN'].includes(error.code) || /unable to open for write/.test(error.message);
      if (!busy || attempt >= 20) throw error;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
}

async function encode(input, crop, widths, base) {
  const meta = await sharp(input).metadata();
  const srcW = crop ? crop.width : meta.width;
  const srcH = crop ? crop.height : meta.height;
  const ws = widths.filter((w) => w <= srcW);
  if (!ws.length || ws[ws.length - 1] < Math.min(srcW, widths[widths.length - 1])) ws.push(srcW);
  const uniq = [...new Set(ws)].sort((a, b) => a - b);
  for (const w of uniq) {
    const pipe = () => {
      let p = sharp(input);
      if (crop) p = p.extract(crop);
      return p.resize({ width: w, withoutEnlargement: true });
    };
    await Promise.all([
      writeWithRetry(() => pipe().avif({ quality: 56, effort: 4 }).toFile(`${base}-${w}.avif`)),
      writeWithRetry(() => pipe().webp({ quality: 80, effort: 5 }).toFile(`${base}-${w}.webp`)),
    ]);
  }
  return { w: srcW, h: srcH, widths: uniq };
}

for (const [slug, cfg] of Object.entries(ASSETS)) {
  if (only && only !== slug) continue;
  if (onlyLoops && !cfg.loops.some(([, name]) => onlyLoops.has(`${slug}/${name}`))) continue;
  const dir = path.join(OUT, slug);
  const captures = path.join(cfg.captureRoot || CAPTURES, cfg.dir);
  // Removed captures must leave the registry too, including the homepage wall's source list.
  if (!onlyLoops) {
    const names = {
      stills: new Set(cfg.stills.filter(([, , opts]) => opts?.only !== 'ba').map(([, name]) => `${slug}/${name}`)),
      ba: new Set(cfg.stills.filter(([, , opts]) => opts?.ba).map(([, name]) => `${slug}/${name}`)),
      loops: new Set(cfg.loops.map(([, name]) => `${slug}/${name}`)),
    };
    for (const kind of Object.keys(names)) {
      for (const key of Object.keys(data[kind])) {
        if (key.startsWith(`${slug}/`) && !names[kind].has(key)) delete data[kind][key];
      }
    }
  }
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, name, opts = {}] of (onlyLoops ? [] : cfg.stills)) {
    const input = path.join(opts.from ? path.join(opts.from, cfg.dir) : captures, rel);
    if (!fs.existsSync(input)) {
      console.log('MISSING', input);
      continue;
    }
    const phone = name.includes('--phone');
    if (opts.only !== 'ba') {
      data.stills[`${slug}/${name}`] = await encode(input, opts.crop, phone ? PHONE_W : DESKTOP_W, path.join(dir, name));
    }
    if (opts.ba) {
      data.ba[`${slug}/${name}`] = await encode(input, opts.crop, phone ? BA_PHONE_W : BA_DESKTOP_W, path.join(dir, `${name}-ba`));
    }
    console.log(slug, name);
  }
  for (const [rel, name, opts = {}] of cfg.loops) {
    if (onlyLoops && !onlyLoops.has(`${slug}/${name}`)) continue;
    const input = path.join(opts.from ? path.join(opts.from, cfg.dir) : captures, rel);
    if (!fs.existsSync(input)) {
      console.log('MISSING', input);
      continue;
    }
    const output = path.join(dir, `${name}.mp4`);
    const phone = name.includes('--phone');
    // A walkthrough starts on the actual first frame. Only covered openings need a lead-in.
    // Loops marked `cleanLoop` already return to their opening frame, so skip seamless().
    const joined = !opts.once && !opts.cleanLoop && seamless(input, output, 1.7 * 1024 * 1024);
    const led = opts.once && opts.leadIn !== false && ledIn(input, output, 1.7 * 1024 * 1024);
    if (!joined && !led) await writeWithRetry(() => fs.copyFileSync(input, output));
    const poster = joined || opts.once || opts.cleanLoop ? firstFrame(output) : fs.readFileSync(input.replace('.mp4', '--poster.jpg'));
    const pm = await sharp(poster).metadata();
    const pw = Math.min(pm.width, phone ? 780 : 1600);
    await writeWithRetry(() => sharp(poster).resize({ width: pw }).webp({ quality: 80 }).toFile(path.join(dir, `${name}-poster.webp`)));
    data.loops[`${slug}/${name}`] = { w: pw, h: Math.round((pm.height * pw) / pm.width), bytes: fs.statSync(output).size, ...(opts.once ? { once: true } : {}) };
    console.log(slug, name, joined ? 'loop (joined)' : led ? 'opening (led in)' : opts.once ? 'play once' : opts.cleanLoop ? 'loop (clean return)' : 'loop');
  }
}

const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const out = { stills: sortObj(data.stills), ba: sortObj(data.ba), loops: sortObj(data.loops) };
await writeWithRetry(() => fs.writeFileSync(
  GEN,
  `// Generated by scripts/build-work-assets.mjs. Do not edit by hand.\n/*DATA${JSON.stringify(out)}DATA*/\n` +
    `export type StillInfo = { w: number; h: number; widths: number[] };\n` +
    `export type LoopInfo = { w: number; h: number; bytes: number; once?: boolean };\n` +
    `export const STILLS: Record<string, StillInfo> = ${JSON.stringify(out.stills, null, 1)};\n` +
    `export const BA: Record<string, StillInfo> = ${JSON.stringify(out.ba, null, 1)};\n` +
    `export const LOOPS: Record<string, LoopInfo> = ${JSON.stringify(out.loops, null, 1)};\n`
));
console.log('wrote', GEN);
if (!onlyLoops) await buildWallAssets(only);
