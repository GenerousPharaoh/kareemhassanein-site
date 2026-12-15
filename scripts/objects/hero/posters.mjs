// Render the static fallbacks with the live WebGL program. Run after build.mjs.
// Optionally pass one study name, e.g. node scripts/objects/hero/posters.mjs endorphins.
// The capture tools can be supplied separately with PLAYWRIGHT_TOOLS.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';
import ts from 'typescript';

const tools = process.env.PLAYWRIGHT_TOOLS || 'C:/Work/Portfolio/captures-2026-10/_tools';
const { chromium } = createRequire(resolve(tools, 'package.json'))('playwright-core');
const poses = { kinetikare: .058, folio: .84, endorphins: .63, 'travel-journal': .88, 'tax-relief-counsel': .64 };
const only = process.argv[2];
if (only && !Object.hasOwn(poses, only)) throw new Error('Unknown study: ' + only);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });

try {
  const page = await browser.newPage();
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://objects.test') return route.abort();
    const path = url.pathname;
    if (path === '/') return route.fulfill({
      contentType: 'text/html', body: '<canvas width="1150" height="920"></canvas>',
    });
    if (path === '/studio' || path === '/lighting' || path === '/linkProgram') {
      const source = await readFile('src/components/home/studies' + path + '.ts', 'utf8');
      const body = ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext });
      return route.fulfill({ contentType: 'text/javascript', body });
    }
    if (path.startsWith('/objects/')) return route.fulfill({ path: resolve('public' + path) });
    return route.abort();
  });
  await page.goto('http://objects.test/');
  await page.evaluate(async () => {
    const { openStudio } = await import('/studio');
    window.studio = await openStudio(document.querySelector('canvas'), new AbortController().signal);
  });
  for (const [name, time] of Object.entries(poses)) {
    if (only && name !== only) continue;
    const png = await page.evaluate(async ({ name, time }) => {
      const { prepare, draw, canvas } = window.studio;
      const model = await prepare(name);
      draw(model, time, false);
      return canvas.toDataURL();
    }, { name, time });
    const data = Buffer.from(png.split(',')[1], 'base64');
    await sharp(data).webp({ quality: 93, alphaQuality: 98, effort: 5 })
      .toFile('public/objects/hero/' + name + '.webp');
  }
} finally {
  await browser.close();
}
