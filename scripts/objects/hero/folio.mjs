// Print artwork for the folder, using the same fictional roles as the
// portfolio's light-mode demo. Only lettering and brand art come from Folio.
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const app = process.env.FOLIO_ROOT || 'C:/Work/tariq-folio';
const tools = process.env.PLAYWRIGHT_TOOLS || 'C:/Work/Portfolio/captures-2026-10/_tools';
const { chromium } = createRequire(resolve(tools, 'package.json'))('playwright-core');
const data = async (path, mime = 'font/woff2') =>
  'data:' + mime + ';base64,' + (await readFile(join(app, path))).toString('base64');

// Locate the normal Latin subset in the local production build.
const dir = '.next/static/chunks';
const css = (await Promise.all((await readdir(join(app, dir)))
  .filter(n => n.endsWith('.css')).map(n => readFile(join(app, dir, n), 'utf8')))).join('\n');
const face = css.match(/font-family:Newsreader;font-style:normal;[^}]*?url\(([^)]+)\)[^}]*?unicode-range:U\+\?\?,/);
if (!face) throw new Error('Expected Folio’s Newsreader font in .next/static');
const assets = {
  title: await data(join(dir, face[1])),
  sans: await data('app/fonts/source-sans/SourceSans3-Semibold.ttf.woff2'),
  mark: await data('public/brand/folio-wordmark.webp', 'image/webp'),
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  const png = await page.evaluate(async ({ title, sans, mark }) => {
    for (const [family, url, weight] of [['Newsreader', title, '200 800'], ['Source', sans, '600']]) {
      document.fonts.add(await new FontFace(family, 'url(' + url + ')', { weight }).load());
    }
    const logo = new Image();
    logo.src = mark;
    await logo.decode();

    // UV bands from top to bottom: two index cards, a slip and a stamping die.
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 2048;
    const g = c.getContext('2d');
    const block = (fill, x, y, w, h, radius = 0) => {
      g.fillStyle = fill;
      g.beginPath();
      g.roundRect(x, y, w, h, radius);
      g.fill();
    };
    const label = (s, x, y, size, fill, serif = false, max = 910) => {
      g.fillStyle = fill;
      g.font = (serif ? '550 ' : '600 ') + size + 'px ' + (serif ? 'Newsreader' : 'Source');
      g.letterSpacing = (serif ? -.038 : -.012) * size + 'px';
      g.fillText(s, x, y, max);
    };

    const navy = '#092943', white = '#fffdf6', azure = '#13568a';
    const wash = g.createLinearGradient(0, 80, 1000, 830);
    wash.addColorStop(0, '#0c2944');
    wash.addColorStop(.52, '#0f3c62');
    wash.addColorStop(1, '#105e91');
    block(wash, 0, 0, 1024, 832);
    label('Best matches', 57, 97, 67, white, true);
    block('#fffdf5', 0, 832, 1024, 640);

    function role(top, initials, company, title, pay, primary) {
      const fg = primary ? white : navy;
      const tint = primary ? '#abdcf7' : azure;
      block(primary ? '#1e4b6c' : '#e2ecef', 55, top, 88, 84, 19);
      label(initials, 72, top + 57, 42, fg, false, 56);
      label(company, 170, top + 60, 54, fg);
      for (let i = 0; i < 4; i++) block(tint, 893 + i * 21, top + 49 - 12 * i, 13, 17 + 12 * i, 6);
      const baseline = top + 216;
      label(title[0], 53, baseline, 111, fg, true);
      label(title[1], 53, baseline + 115, 111, fg, true);
      block(primary ? '#547694' : '#b6c9d1', 55, baseline + 165, 908, 3);
      label(pay, 55, baseline + 265, 69, fg);
      block(primary ? '#547c9f' : '#c1d2dc', 533, baseline + 228, 426, 18, 9);
      block(tint, primary ? 685 : 615, baseline + 228, primary ? 159 : 142, 18, 9);
    }
    role(239, 'JG', 'Juneleaf Goods', ['Operations', 'Planning Manager'], '$92k – $116k', true);
    role(927, 'F&', 'Fern & Kiln', ['Supply', 'Planning Lead'], '$88k – $108k', false);

    block('#f8fbfa', 0, 1472, 1024, 320);
    label('Applications', 63, 1608, 129, navy, true);
    for (const [x, w, ink] of [[64, 223, '#587283'], [298, 426, '#0e649d'], [735, 225, '#565693']]) {
      block(ink, x, 1659, w, 31, 16);
    }
    for (const [x, stage, ink] of [[60,'Preparing','#41596b'],[373,'Submitted','#0e578c'],[711,'Interview','#565693']]) {
      label(stage, x, 1761, 50, ink);
    }
    // Isolate the die from the print bands when compositing the logo.
    g.save();
    g.beginPath();
    g.rect(0, 1792, 1024, 256);
    g.clip();
    g.drawImage(logo, 55, 1797, 914, 247);
    g.globalCompositeOperation = 'source-in';
    block('#ffffff', 0, 1792, 1024, 256);
    g.globalCompositeOperation = 'destination-over';
    block('#000000', 0, 1792, 1024, 256);
    g.restore();
    // Preserve the changes of plane in the folded-page symbol.
    g.globalAlpha = .55;
    g.drawImage(logo, 0, 0, 320, 312, 55, 1797, 254, 247);
    return c.toDataURL();
  }, assets);
  await sharp(Buffer.from(png.split(',')[1], 'base64'))
    .webp({ quality: 94, effort: 5, smartSubsample: true }).toFile('public/objects/hero/folio-print.webp');
} finally {
  await browser.close();
}
