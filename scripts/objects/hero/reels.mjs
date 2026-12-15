// Run from the repo root with ffmpeg on PATH (or set FFMPEG).
// Pass a reel name to regenerate just its two sizes, e.g. node scripts/objects/hero/reels.mjs endorphins
// Use the same approved takes as the case studies. When the original capture
// folder is available, skip the intermediate compression of the looping clips.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import sharp from 'sharp';
import { ASSETS, CAPTURES } from '../../work-assets.mjs';

const out = 'public/objects/hero/reels';
await mkdir(out, { recursive: true });

function ffmpeg(...args) {
  return execFileSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-y', ...args], {
    windowsHide: true, maxBuffer: 12 * 1024 * 1024,
  });
}

function capture(slug, kind, name) {
  const cfg = ASSETS[slug];
  const [file, , opts] = cfg[kind].find(([, id]) => id === name);
  const path = [opts?.from ?? cfg.captureRoot ?? CAPTURES, cfg.dir, file].join('/');
  return existsSync(path) ? path : null;
}

function recording(slug, clip, start = 0) {
  const original = capture(slug, 'loops', clip);
  // build-work-assets.mjs starts these loops half a second into the take.
  const offset = start + (original ? .5 : 0);
  return ['-ss', String(offset), '-i', original ?? `public/work-media/${slug}/${clip}.mp4`];
}

function still(slug, name) {
  const id = name + '--desktop';
  const input = capture(slug, 'stills', id) ?? `public/work-media/${slug}/${id}-1600.webp`;
  return ['-loop', '1', '-framerate', '30', '-i', input];
}

async function exportReel(name, hd, inputs, graph) {
  if (process.argv[2] && name !== process.argv[2]) return;
  const path = out + '/' + name + (hd ? '-hd' : '');
  // The travel scroll is full-frame photography. Keep the byte cost down on
  // that take while preserving fine lettering and line art on the other UIs.
  const quality = name === 'travel-journal-phone' ? 24 : hd ? 20 : 19;
  ffmpeg(...inputs, '-filter_complex', graph, '-an', '-t', '3.8',
    '-c:v', 'libx264', '-crf', String(quality), '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', path + '.mp4');
  // The poster is the exact opening frame, including during reduced motion.
  const poster = ffmpeg('-i', path + '.mp4', '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', 'pipe:1');
  const { width, height, size } = await sharp(poster).webp({ quality: 92, smartSubsample: true })
    .toFile(path + '.webp');
  console.log(name, width, height, size, (await stat(path + '.mp4')).size);
}

for (const hd of [false, true]) {
  const [w, h, rail] = hd ? [1440, 900, 240] : [896, 560, 150];
  const tablet = `scale=${w}:${h}:flags=lanczos`;
  const phone = hd ? 'scale=624:1350:flags=lanczos' : 'scale=390:844:flags=lanczos';

  // Keep both encodes on exactly the same timeline. Hold the first frame
  // through the reveal before the atlas scroll.
  for (const [slug, clip, start, end, mobile = false, hold = 0] of [
    ['kinetikare', 'atlas-scroll', 0, 4.43, false, .69],
    ['kinetikare', 'hero-drift', 0, 4.7, true],
    ['techniques-combat', 'film-strip', .38, 4.18],
    ['folio', 'pay', .12, 4.24, true],
    ['travel-journal', 'chapter', .16, 2.59],
    ['travel-journal', 'travels-scroll', .28, 3.45, true],
  ]) {
    const speed = (end - start) / (3.8 - hold);
    const input = recording(slug, clip + (mobile ? '--phone' : '--desktop'), start);
    await exportReel(slug + (mobile ? '-phone' : ''), hd, input,
      `[0:v]setpts=(PTS-STARTPTS)/${speed},fps=30,${mobile ? phone : tablet},setsar=1,tpad=start_mode=clone:start_duration=${hold}`);
  }

  const screen = `${tablet},setsar=1,format=yuv444p`;

  // Follow the clinic's own room transition with the real team filter.
  // Scroll the two captures as one surface so text stays solid during the handoff.
  const rooms = recording('endorphins', 'clinic-scene--desktop', .7);
  const team = recording('endorphins', 'team-filter--desktop');
  const scroll = "oh*(1-cos(PI*clip((t-1.7)/.46,0,1)))/2";
  await exportReel('endorphins', hd, [...rooms, ...team], [
    `[0:v]setpts=(PTS-STARTPTS)/1.22,fps=30,${screen}[rooms]`,
    // The directory briefly clears during filtering. Dissolve between populated frames.
    `[1:v]fps=30,${screen},split[all][selected]`,
    '[all]trim=end=0.6,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=2.5[grid]',
    '[selected]trim=start=0.94,setpts=PTS-STARTPTS[profiles]',
    '[grid][profiles]xfade=transition=fade:duration=0.23:offset=2.73[team]',
    `[rooms][team]vstack=shortest=1,crop=${w}:${h}:0:'${scroll}'`,
  ].join(';'));

  // Keep the wide notice reader in proportion by extending its navy margin.
  const law = 'tax-relief-counsel';
  await exportReel(law, hd, [...still(law, 'home-hero'), ...recording(law, 'decoder--desktop')], [
    `[0:v]${screen},settb=AVTB[home]`,
    `[1:v]setpts=PTS/1.45,fps=30,scale=${w}:-2:flags=lanczos,pad=${w}:${h}:0:(oh-ih)/2:0x132c40,setsar=1,format=yuv444p,settb=AVTB[reader]`,
    '[home][reader]xfade=transition=slideup:duration=0.36:offset=1.12',
  ].join(';'));

  // Keep the Folio navigation rail fixed during the comparison.
  await exportReel('folio', hd, [...still('folio', 'home-hero'), ...still('folio', 'comparison')], [
    `[0:v]${screen},split[a][b]`, `[1:v]${screen},split[c][d]`,
    `[a]crop=${rail}:${h}:0:0[railA]`, `[c]crop=${rail}:${h}:0:0[railB]`,
    `[b]crop=${w - rail}:${h}:${rail}:0[pageA]`, `[d]crop=${w - rail}:${h}:${rail}:0[pageB]`,
    '[railA][railB]xfade=transition=fade:duration=0.18:offset=1.32[rail]',
    '[pageA][pageB]xfade=transition=slideleft:duration=0.32:offset=1.4[page]',
    '[rail][page]hstack',
  ].join(';'));
}
