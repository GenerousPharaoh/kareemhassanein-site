// Render after the production build with the same typeface as the homepage.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readdir, readFile } from 'node:fs/promises';

const require = createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json');
const { chromium } = require('playwright-core');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const output = path.resolve(root, process.env.NEXT_DIST_DIR || '.next', 'static');
const chunks = path.join(output, 'chunks');
const styles = (await readdir(chunks)).filter(name => name.endsWith('.css'));
const css = (await Promise.all(styles.map(f => readFile(path.join(chunks, f), 'utf8')))).join('\n');
const faces = css.match(/@font-face\{[^}]+\}/g) ?? [];
const fonts = ['Mona Sans'].map(family => {
  const face = faces.find(rule => rule.includes(family) && /U\+(?:\?\?|0{1,4}-(?:00)?ff),/i.test(rule));
  if (!face) throw new Error(`Build the site first to provide ${family}.`);
  return face.replace('../media/', pathToFileURL(path.join(output, 'media')).href + '/');
});

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(pathToFileURL(path.join(here, 'og.html')).href);
  await page.addStyleTag({ content: fonts.join('\n') });
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images, image => image.decode()));
    await document.fonts.ready;
    if (Array.from(document.fonts).some(font => font.status !== 'loaded')) throw new Error('Font not loaded');
  });
  await page.screenshot({ path: path.join(root, 'public/og.png') });
} finally {
  await browser.close();
}
