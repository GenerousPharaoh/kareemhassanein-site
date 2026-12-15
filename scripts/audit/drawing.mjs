import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json');
const { chromium } = require('playwright-core');

const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) || 'http://127.0.0.1:4348';
const out = path.resolve(process.argv.find((a) => a.startsWith('--out='))?.slice(6) || 'output/flow/drawing');
fs.mkdirSync(out, { recursive: true });

const EXPECTED_WIDTHS = [
  [164, 304, 304],
  [114, 354, 114],
  [292, 332, 138],
  [158, 314, 158],
];

const checks = [];
const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  for (const [width, height] of [
    [390, 844],
    [1280, 680],
    [1440, 900],
  ].filter(([w]) => !process.argv.includes('--desktop-only') || w >= 1280)) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: width === 390 ? 2 : 1.5,
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base + '/about', { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    const drawing = page.locator('[data-process-drawing]');
    const nav = page.getByRole('navigation', { name: 'How I work' });
    const progress = () => drawing.evaluate((el) => Number(el.style.getPropertyValue('--process-position')));
    const waitForStep = (i) =>
      page.waitForFunction((step) => {
        const el = document.querySelector('[data-process-drawing]');
        return Math.abs(Number(el.style.getPropertyValue('--process-position')) - step) < 0.01 && el.dataset.active === String(step);
      }, i);

    const names = ['Planning', 'Design', 'Revisions', 'After launch'];
    const jump = (i) => nav.getByRole('link', { name: names[i], exact: true }).click();

    await drawing.scrollIntoViewIfNeeded();
    await drawing.evaluate((el) => {
      window.processFrames = [];
      new MutationObserver(() => {
        const p = Number(el.style.getPropertyValue('--process-position'));
        const w0 = Number(el.querySelector('[data-process-surface="0"]').getAttribute('width'));
        window.processFrames.push({ progress: p, w0 });
      }).observe(el, { attributes: true, attributeFilter: ['style'] });
    });

    for (const [i, name] of names.entries()) {
      await jump(i);
      if (i === 2) {
        await page.waitForFunction(() => window.processFrames.some((f) => f.progress > 1.15 && f.progress < 1.85));
        await drawing.screenshot({ path: path.join(out, `morph-${width}-mid.png`) });
      }
      await waitForStep(i);
      assert.equal(await nav.getByRole('link', { name, exact: true }).getAttribute('aria-current'), 'location');

      const widths = await drawing.evaluate((el) =>
        [0, 1, 2].map((idx) => Math.round(Number(el.querySelector(`[data-process-surface="${idx}"]`).getAttribute('width'))))
      );
      assert.deepEqual(widths, EXPECTED_WIDTHS[i], `${name} panel widths`);
      await drawing.screenshot({ path: path.join(out, `drawing-${width}-${i}.png`) });
    }

    const frames = await page.evaluate(() => window.processFrames);
    const mid = frames.filter((f) => f.progress > 1.05 && f.progress < 1.95);
    assert.ok(new Set(mid.map((f) => f.w0.toFixed(1))).size >= 4, 'Panels must smoothly interpolate geometry between stages');

    // Direction reversal mid-flight
    await jump(1);
    await page.waitForFunction(() => {
      const p = Number(document.querySelector('[data-process-drawing]').style.getPropertyValue('--process-position'));
      return p < 2.8 && p > 1.15;
    });
    await jump(2);
    await waitForStep(2);
    await jump(3);
    await waitForStep(3);

    // Reduced motion snaps cleanly
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'off');
    await jump(0);
    await waitForStep(0);
    await jump(3);
    await waitForStep(3);
    await page.waitForTimeout(160);
    assert.equal(await progress(), 3, 'Reduced-motion drawing stays still');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));

    // Topic jump & Back restoration from /ai
    await jump(1);
    await waitForStep(1);
    await page.locator('[data-process]').getByRole('link', { name: 'How I use AI', exact: true }).click();
    await page.waitForURL(base + '/ai');
    await page.goBack();
    await page.waitForSelector('[data-process-drawing]');
    await waitForStep(1);
    assert.deepEqual(errors, []);

    checks.push(`${width}: morphing plates, stage geometry, reversal, reduced motion and Back`);
    console.log('PASS ' + checks.at(-1));
    await ctx.close();
  }

  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(base + '/about', { waitUntil: 'load' });
  assert.equal(await page.locator('[data-process-step]').count(), 4);
  assert.equal(await page.locator('[data-process-surface]').count(), 3);
  assert.equal(await page.locator('h1').count(), 1);
  checks.push('No JavaScript: complete 4-step process text and initial 3-plate illustration');
  console.log('PASS ' + checks.at(-1));
  await ctx.close();

  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ base, checks }, null, 2));
} finally {
  await browser.close();
}
