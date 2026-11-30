// Two checks for the kinds of flicker the frame-by-frame probe (flicker.mjs) cannot count:
//   1. WAITING - anything below the fold that sits faded, waiting for a scroll trigger. Content that
//      fades in as it crosses the foot of the screen reads as the page blinking on the way down, so
//      nothing may wait at less than full opacity. (The before-and-after slider's hidden range input
//      is the one exception; it is there for the keyboard.)
//   2. HOVER   - with the pointer resting over a home-page tile, nothing may light up when scrolling
//      stops. Hover comes back only once the pointer itself moves, and a click without moving it
//      must still follow the link.
// Usage: node scripts/audit/waiting.mjs <base>     (a production build: npm run build, then next start)
import { createRequire } from 'node:module';
const require = createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json');
const { chromium } = require('playwright-core');

const base = process.argv[2];
if (!base) throw new Error('usage: node scripts/audit/waiting.mjs <base>');
const ROUTES = ['/', '/work', '/work/tax-relief-counsel', '/work/endorphins', '/work/techniques-combat', '/services', '/pricing', '/about', '/notes', '/notes/google-ads-leads-button-clicks', '/ai', '/look', '/book'];

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--hide-scrollbars', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
let failures = 0;

for (const size of [[1280, 680], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, isMobile: size[0] < 600, hasTouch: size[0] < 600 });
  const page = await ctx.newPage();
  for (const route of ROUTES) {
    await page.goto(base + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(route === '/' ? 4500 : 1500);
    const faded = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('main *, body > footer *')) {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight || r.width < 40 || r.height < 16) continue;
        if (el.matches('input[type="range"]') || el.closest('[hidden], [aria-hidden="true"], dialog, details:not([open]) > :not(summary)')) continue;
        if (Number(getComputedStyle(el).opacity) >= 0.9) continue;
        if (el.parentElement && Number(getComputedStyle(el.parentElement).opacity) < 0.9) continue;
        out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)} at ${getComputedStyle(el).opacity}: "${(el.textContent || '').trim().slice(0, 40)}"`);
      }
      return out;
    });
    failures += faded.length;
    console.log(`WAITING ${size[0]} ${route}: ${faded.length ? faded.length + ' faded\n   ' + faded.slice(0, 6).join('\n   ') : 'none'}`);
  }
  await ctx.close();
}

// Hover at rest, on the home page's tiles
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 680 } });
  const page = await ctx.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(4500);
  const arrow = (x, y) => page.evaluate(([px, py]) => {
    let tile = document.elementFromPoint(px, py);
    while (tile && !tile.querySelector?.(':scope [class*="arrow"]')) tile = tile.parentElement;
    const a = tile?.querySelector('[class*="arrow"]');
    return a ? getComputedStyle(a).backgroundColor : 'none';
  }, [x, y]);
  const lit = (c) => c !== 'none' && c !== 'rgba(0, 0, 0, 0)';
  await page.mouse.move(400, 300);
  for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(16); }
  await page.waitForTimeout(1700);
  const atRest = await arrow(400, 300);
  await page.mouse.move(408, 306, { steps: 4 });
  await page.waitForTimeout(500);
  const moved = await arrow(408, 306);
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(1700);
  const atRestAgain = await arrow(408, 306);
  const before = page.url();
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(1800);
  const followed = page.url() !== before;
  const ok = !lit(atRest) && lit(moved) && !lit(atRestAgain) && followed;
  if (!ok) failures++;
  console.log(`HOVER at rest after a scroll: ${lit(atRest) ? 'LIT (wrong)' : 'unlit'}; after the pointer moved: ${lit(moved) ? 'lit' : 'UNLIT (wrong)'}; at rest again: ${lit(atRestAgain) ? 'LIT (wrong)' : 'unlit'}; click without moving: ${followed ? 'followed the link' : 'DID NOTHING (wrong)'}`);
  await ctx.close();
}

await browser.close();
console.log(failures ? `${failures} problem(s)` : 'clean');
process.exit(failures ? 1 : 0);
