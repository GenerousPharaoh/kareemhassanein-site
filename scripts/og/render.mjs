// Render after the production build so the share card uses the site's own
// variable font. No network request or browser installed font is necessary.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readdir, readFile } from 'node:fs/promises';

const require = createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json');
const { chromium } = require('playwright-core');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const media = path.resolve(root, process.env.NEXT_DIST_DIR || '.next', 'static/media');
const font = (await readdir(media)).find(name => name.includes('-s.p.') && name.endsWith('.woff2'));
if (!font) throw new Error('Build the website first to provide the Latin Mona Sans font.');

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(pathToFileURL(path.join(here, 'og.html')).href);
  const mark = await readFile(path.resolve(root, 'public/identity/kareem-hassanein.svg'), 'base64');
  await page.addStyleTag({ content: `h1 { mask-image: url("data:image/svg+xml;base64,${mark}"); } @font-face {
    font-family:'Mona Sans'; src:url('${pathToFileURL(path.join(media, font)).href}');
    font-weight: 200 900; font-stretch: 75% 125%;
  }` });
  await page.evaluate(async () => {
    const fonts = await document.fonts.load("600 105px 'Mona Sans'");
    if (!fonts.length) throw new Error('Mona Sans not loaded');
    await Promise.all(Array.from(document.images, image => image.decode()));
  });
  await page.screenshot({ path: path.join(root, 'public/og.png') });
} finally {
  await browser.close();
}
