// Flicker probe: samples the effective opacity, visibility and position of every text block and
// picture on screen, each animation frame, from the first document frame on. Reports
//   DROP  - painted, then hidden while still on screen (content vanishing after hydration)
//   BLINK - painted, hidden, painted again within 2.5 s
//   JUMP  - moved more than 14 px in one frame beyond what the scroll explains
//   THEME - header colour flips
// Usage: node scripts/audit/flicker.mjs <base> <route> [--phone] [--scenario=load|scroll|reload|nav] [--to=/route]
//        [--throttle=4] [--slow] [--before=350]   (a slow processor and connection widen the gap between the
//        first paint and the scripts starting, which is where content drawn by the server gets hidden)
// Run against a production build (npm run build, then next start), not the live site.
// From Git Bash, set MSYS_NO_PATHCONV=1 so the route is not rewritten.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json');
const { chromium } = require('playwright-core');

const [base, route0 = '/'] = process.argv.slice(2);
const route = route0.replace(/^[A-Za-z]:[\\/].*?Git[\\/]?/, '/');
const flag = (n, d) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.split('=')[1] : d; };
const phone = process.argv.includes('--phone');
const throttle = Number(flag('throttle', 1));
const scenario = flag('scenario', 'load');
const to = flag('to', '/work');
const size = flag('size', phone ? '390x844' : '1280x680').split('x').map(Number);

const SAMPLER = () => {
  if (window.__fl) return;
  const fl = (window.__fl = { events: [], frames: 0, t0: performance.now(), marks: [] });
  const st = new WeakMap();
  const SEL = 'h1,h2,h3,h4,p,li,dt,dd,a,button,img,video,canvas,figure,blockquote,summary,label,input,[data-reveal],[data-enter],[data-up],[data-rise],[data-fade],[data-after],[data-chip],[data-word],[data-big],[data-rule]';
  const name = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(/\s+/).filter(Boolean).slice(0, 2).join('.') : '';
    const data = [...el.attributes].filter((a) => a.name.startsWith('data-')).map((a) => a.name.slice(5)).slice(0, 3).join(',');
    const text = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('alt') || el.getAttribute('src') || '').replace(/\s+/g, ' ').trim().slice(0, 44);
    return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}${data ? '[' + data + ']' : ''} "${text}"`;
  };
  let lastScroll = 0;
  let headerBg = '';
  const tick = () => {
    const now = performance.now() - fl.t0;
    fl.frames++;
    const cache = new Map();
    const eff = (n) => {
      if (!n || n.nodeType !== 1) return { o: 1, v: true };
      const c = cache.get(n);
      if (c) return c;
      const cs = getComputedStyle(n);
      const p = eff(n.parentElement);
      const r = { o: p.o * parseFloat(cs.opacity || '1'), v: p.v && cs.visibility !== 'hidden' && cs.display !== 'none' };
      cache.set(n, r);
      return r;
    };
    const sy = window.scrollY;
    const ds = sy - lastScroll;
    lastScroll = sy;
    if (document.body) {
      for (const el of document.querySelectorAll(SEL)) {
        const b = el.getBoundingClientRect();
        if (b.width < 6 || b.height < 6) continue;
        const on = b.bottom > 8 && b.top < innerHeight - 8 && b.right > 0 && b.left < innerWidth;
        let s = st.get(el);
        if (!on) { if (s) { s.on = false; s.seen = 0; s.hiddenAt = -1; } continue; }
        const e = eff(el);
        const shown = e.v && e.o > 0.5;
        if (!s) { s = { on: true, seen: 0, hiddenAt: -1, top: b.top, everShown: false, o: e.o }; st.set(el, s); }
        if (s.on && s.seen > 0) {
          const moved = b.top - s.top + ds;
          if (shown && Math.abs(moved) > 14 && Math.abs(b.top - s.top) > 14 && s.shown) fl.events.push({ k: 'JUMP', t: Math.round(now), y: Math.round(sy), el: name(el), px: Math.round(moved) });
        }
        if (shown) {
          if (s.hiddenAt >= 0 && s.everShown && now - s.hiddenAt < 2500) fl.events.push({ k: 'BLINK', t: Math.round(now), y: Math.round(sy), el: name(el), ms: Math.round(now - s.hiddenAt), top: Math.round(b.top) });
          s.hiddenAt = -1;
          s.seen++;
          if (s.seen >= 2) s.everShown = true;
        } else {
          if (s.shown && s.seen >= 2 && s.on) {
            fl.events.push({ k: 'DROP', t: Math.round(now), y: Math.round(sy), el: name(el), o: +e.o.toFixed(2), top: Math.round(b.top) });
            s.hiddenAt = now;
          }
          s.seen = 0;
        }
        s.shown = shown; s.on = true; s.top = b.top; s.o = e.o;
      }
      const h = document.querySelector('body > header');
      if (h) {
        const bg = getComputedStyle(h).getPropertyValue('--hdr-bg').trim() + '|' + (h.getAttribute('data-theme') || '');
        if (headerBg && bg !== headerBg) fl.events.push({ k: 'THEME', t: Math.round(now), y: Math.round(sy), el: bg });
        headerBg = bg;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--hide-scrollbars', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: phone ? 2 : 1.5, isMobile: phone, hasTouch: phone, reducedMotion: 'no-preference' });
await ctx.addInitScript(SAMPLER);
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
const cdp = await ctx.newCDPSession(page);
if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
if (process.argv.includes('--slow')) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8 * 1, uploadThroughput: 750e3 / 8 }); }

const wheel = async (total, step = 90, gap = 16) => {
  // real wheel input, so Lenis (desktop) and native touch-less scroll both run their own paths
  if (phone) {
    await page.evaluate(async ({ total, step, gap }) => {
      for (let d = 0; d < total; d += step) { window.scrollBy(0, step); await new Promise((r) => setTimeout(r, gap)); }
    }, { total, step: step / 3, gap });
  } else {
    await page.mouse.move(size[0] / 2, size[1] / 2);
    for (let d = 0; d < total; d += step) { await page.mouse.wheel(0, step); await page.waitForTimeout(gap); }
  }
};
const mark = (label) => page.evaluate((l) => window.__fl && window.__fl.marks.push({ l, t: Math.round(performance.now() - window.__fl.t0) }), label).catch(() => {});

await page.goto(base + route, { waitUntil: 'commit' });
if (scenario === 'load') {
  await page.waitForTimeout(5000);
} else if (scenario === 'scroll') {
  await page.waitForTimeout(Number(flag('before', 350)));
  await mark('scroll-start');
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await wheel(h + 400, Number(flag('step', 90)), Number(flag('gap', 16)));
  await page.waitForTimeout(1500);
  await mark('scroll-up');
  await wheel(-0, 0, 0);
  if (!phone) for (let d = 0; d < h; d += 120) { await page.mouse.wheel(0, -120); await page.waitForTimeout(12); }
  else await page.evaluate(async () => { for (let y = scrollY; y > 0; y -= 40) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 12)); } scrollTo(0, 0); });
  await page.waitForTimeout(1200);
} else if (scenario === 'reload') {
  await page.waitForTimeout(2500);
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const y = Number(flag('y', Math.round(h * 0.45)));
  await page.evaluate((y) => scrollTo(0, y), y);
  await page.waitForTimeout(1200);
  await page.reload({ waitUntil: 'commit' });
  await page.waitForTimeout(4500);
} else if (scenario === 'nav') {
  await page.waitForTimeout(3500);
  await mark('click');
  await page.evaluate((to) => { const a = [...document.querySelectorAll('a[href]')].find((x) => new URL(x.href).pathname === to); a && a.click(); }, to);
  await page.waitForTimeout(3000);
  await mark('wheel');
  await wheel(1600);
  await page.waitForTimeout(800);
  await mark('back');
  await page.goBack({ waitUntil: 'commit' }).catch(() => {});
  await page.waitForTimeout(3000);
}
const out = await page.evaluate(() => ({ events: window.__fl.events, frames: window.__fl.frames, marks: window.__fl.marks, ms: Math.round(performance.now() - window.__fl.t0) }));
await browser.close();

const by = {};
for (const e of out.events) (by[e.k] ||= []).push(e);
console.log(`\n== ${route} ${phone ? 'phone' : 'laptop'} ${size.join('x')} scenario=${scenario} throttle=${throttle}  frames=${out.frames} in ${out.ms}ms (${(out.frames / (out.ms / 1000)).toFixed(0)} fps)`);
console.log('marks', JSON.stringify(out.marks));
for (const k of ['DROP', 'BLINK', 'JUMP', 'THEME']) {
  const list = by[k] || [];
  console.log(`-- ${k}: ${list.length}`);
  const seen = new Map();
  for (const e of list) { const key = e.el; if (!seen.has(key)) seen.set(key, []); seen.get(key).push(e); }
  let n = 0;
  for (const [el, evs] of seen) {
    if (n++ >= Number(flag('max', 40))) { console.log(`   ... ${seen.size - n + 1} more elements`); break; }
    const e = evs[0];
    console.log(`   t=${e.t} y=${e.y} x${evs.length} ${el}${e.ms !== undefined ? ' hiddenFor=' + e.ms + 'ms' : ''}${e.px !== undefined ? ' px=' + evs.map((x) => x.px).slice(0, 6).join(',') : ''}${e.o !== undefined ? ' o=' + e.o : ''}${e.top !== undefined ? ' top=' + e.top : ''}`);
  }
}
if (errors.length) console.log('console errors:', errors.slice(0, 5));
fs.mkdirSync('output/flicker', { recursive: true });
fs.writeFileSync(`output/flicker/${route.replace(/\W+/g, '_') || 'home'}-${phone ? 'phone' : 'laptop'}-${scenario}.json`, JSON.stringify(out));
