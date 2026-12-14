// Rebuild the short, silent homepage excerpts after generating work-media.
// Run from the repo root with ffmpeg on PATH (or set FFMPEG).
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const out = 'public/objects/hero/reels';
await mkdir(out, { recursive: true });
function ffmpeg(...args) {
  return execFileSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-y', ...args], { windowsHide: true });
}

// Keep the first frame as a normal image. It also serves as the design for
// motion-off, an unavailable decoder, or a slow first visit.
async function exportReel(name, inputs, graph) {
  const path = out + '/' + name;
  ffmpeg(...inputs, '-filter_complex', graph, '-an', '-t', '3.8',
    '-c:v', 'libx264', '-crf', name.endsWith('-phone') ? '24' : '21', '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', path + '.mp4');
  const poster = ffmpeg('-i', path + '.mp4', '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', 'pipe:1');
  const { width, height, size } = await sharp(poster).webp({ quality: 92, smartSubsample: true })
    .toFile(path + '.webp');
  console.log(name, width, height, size);
}

const tablet = 'scale=896:560:flags=lanczos';
const phone = 'scale=390:844:flags=lanczos';
const recording = (slug, clip, mobile = false) =>
  'public/work-media/' + slug + '/' + clip + (mobile ? '--phone' : '--desktop') + '.mp4';
const still = (slug, shot) => ['-loop', '1', '-framerate', '30', '-i',
  'public/work-media/' + slug + '/' + shot + '--desktop-1600.webp'];

// Stop on the interaction's result. The reverse journey belongs to the
// looping case study videos, never to the outgoing frame of the hero.
for (const [slug, clip, start, end, mobile = false, hold = 0] of [
  ['kinetikare', 'atlas-scroll', 0, 4.43, false, .69],
  ['kinetikare', 'hero-drift', 0, 4.7, true],
  ['techniques-combat', 'film-strip', .38, 4.18],
  ['folio', 'pay', .12, 4.24, true],
  ['endorphins', 'team-filter', 0, 5.43, false, .59],
  ['travel-journal', 'chapter', .16, 2.59],
  ['travel-journal', 'travels-scroll', .28, 3.45, true],
]) {
  // Leave space for the device reveal before the atlas scroll and first filter.
  const speed = (end - start) / (3.8 - hold);
  await exportReel(slug + (mobile ? '-phone' : ''), ['-ss', String(start), '-i', recording(slug, clip, mobile)],
    `[0:v]setpts=(PTS-STARTPTS)/${speed},fps=30,${mobile ? phone : tablet},setsar=1,tpad=start_mode=clone:start_duration=${hold}`);
}

// Move from the current homepage into the live notice chooser. Its
// recording is wide, so extend the navy margin instead of stretching it.
const law = 'tax-relief-counsel';
await exportReel(law, [...still(law, 'home-hero'), '-i', recording(law, 'decoder')], [
  `[0:v]${tablet},setsar=1,format=yuv444p,settb=AVTB[home]`,
  '[1:v]setpts=PTS/1.45,fps=30,scale=896:-2:flags=lanczos,pad=896:560:0:(oh-ih)/2:0x132c40,setsar=1,format=yuv444p,settb=AVTB[reader]',
  '[home][reader]xfade=transition=slideup:duration=0.36:offset=1.12',
].join(';'));

// The two light demo captures share a navigation rail. Keep it registered
// while the dashboard gives way to the side-by-side salary comparison.
await exportReel('folio', [...still('folio', 'home-hero'), ...still('folio', 'comparison')], [
  `[0:v]${tablet},setsar=1,format=yuv444p,split[a][b]`,
  `[1:v]${tablet},setsar=1,format=yuv444p,split[c][d]`,
  '[a]crop=150:560:0:0[railA]', '[c]crop=150:560:0:0[railB]',
  '[b]crop=746:560:150:0[pageA]', '[d]crop=746:560:150:0[pageB]',
  '[railA][railB]xfade=transition=fade:duration=0.18:offset=1.32[rail]',
  '[pageA][pageB]xfade=transition=slideleft:duration=0.32:offset=1.4[page]',
  '[rail][page]hstack',
].join(';'));
