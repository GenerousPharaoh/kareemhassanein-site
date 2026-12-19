// Capture the private journal from a running local production build. Pass the
// resulting directory to scripts/home-reels.mjs via JOURNAL_CAPTURES.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json');
const { chromium } = require('playwright-core');
const output = process.env.JOURNAL_CAPTURES || 'output/qa';
const { origin, hostname } = new URL(process.env.JOURNAL_BASE || 'http://127.0.0.1:4501');
if (!['localhost', '127.0.0.1'].includes(hostname)) throw Error('Use a local journal preview.');
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce',
  });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || route.request().method() !== 'GET') return route.abort();
    const source = url.searchParams.get('url');
    if (url.pathname === '/_next/image' && source?.startsWith('/') && !source.startsWith('//')) {
      return route.continue({ url: origin + source });
    }
    return route.continue();
  });
  const visit = async route => {
    await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
  };
  const position = locator => locator.evaluate(el => Math.round(el.getBoundingClientRect().top + scrollY));
  const chapter = title => page.locator('h2,h3').filter({ hasText: title }).first();
  const capture = async (name, top) => {
    await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), top);
    await page.waitForTimeout(450);
    await page.evaluate(() => Promise.all(Array.from(document.images)
      .filter(img => img.getBoundingClientRect().bottom > 0 && img.getBoundingClientRect().top < innerHeight)
      .map(img => img.decode())));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(output, 'dd-' + name + '.png') });
  };

  await visit('/');
  await capture('couple', 810);
  await visit('/my-travels');
  await capture('postcard', 108);
  for (const country of ['Peru', 'Portugal']) await capture(country, await position(chapter(country)) - 232);
  await visit('/the-travel-club');
  await capture('plans', await position(page.locator('#membership-details')) + 290);
  await page.setViewportSize({ width: 390, height: 844 });
  await visit('/my-travels');
  await capture('phonePeru', await position(chapter('Peru')) - 98);
} finally {
  await browser.close();
}
