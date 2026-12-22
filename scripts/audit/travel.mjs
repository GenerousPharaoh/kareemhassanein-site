// Travel the site the way a visitor does and judge what was actually drawn.
//
//   node scripts/audit/travel.mjs --base=http://127.0.0.1:4612 [--engine=chrome|webkit]
//        [--size=laptop|desktop|phone|tablet] [--throttle=4] [--only=regex] [--skip=regex]
//        [--sheets=flagged|all|none] [--out=dir]
//
// Every scenario starts from a fresh page, then goes forward through a real entry point
// (header, phone menu, hero, cards, Next case, in-text links, footer, hash links, logo),
// presses browser Back and Forward, and repeats fast (Back during a transition, double
// clicks, Back twice, Back out of an open menu or gallery, reload then Back, a swipe where
// the browser has already shown the page, a return from the back-forward cache).
//
// After every step it checks the state a visitor would see: address, scroll position
// (top, restored or at the hash), header colours and menu, leftover overlays and scroll
// locks, focus, late layout shift, unloaded images, black video, hidden 3D objects. In
// Chrome it also films each step with the compositor screencast (WebKit: Playwright video)
// and scores the frames: one- or two-frame blinks, black areas, and frames that differ from
// the settled page after the step said it was done. Contact sheets of flagged steps go to
// --out for a person to look at. Exit code 1 when anything failed.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import sharp from 'sharp';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const flag = (name) => process.argv.includes(`--${name}`);
const base = arg('base', 'http://127.0.0.1:4612');
const engine = arg('engine', 'chrome');
const sizeName = arg('size', 'laptop');
const throttle = Number(arg('throttle', '1'));
const only = arg('only') ? new RegExp(arg('only')) : null;
const group = arg('group');
const skip = arg('skip') ? new RegExp(arg('skip')) : null;
const sheets = arg('sheets', 'flagged');
const out = path.resolve(arg('out', `output/travel/${engine}-${sizeName}${throttle > 1 ? `-x${throttle}` : ''}`));
const verbose = flag('verbose');
fs.mkdirSync(out, { recursive: true });

const SIZES = {
  laptop: { viewport: { width: 1280, height: 680 } },
  desktop: { viewport: { width: 1440, height: 900 } },
  tablet: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
};
const size = SIZES[sizeName];
if (!size) throw new Error('unknown size ' + sizeName);
const phone = !!size.isMobile;
const wide = size.viewport.width >= 960;

let pwRoot;
try { pwRoot = createRequire(import.meta.url).resolve('playwright/package.json'); } catch {
  pwRoot = path.join(execSync('npm root -g').toString().trim(), 'playwright', 'package.json');
}
const { chromium, webkit } = createRequire(pwRoot)('playwright');

// ---------------------------------------------------------------- page instrumentation
// Runs before any page script. Records transitions, popstate, pageshow, layout shifts and
// a per-frame trace of scroll position, so a jump the snapshot hid can be told from one the
// visitor saw.
function instrument(opts) {
  const nav = (window.__nav = { log: [], vt: 0, vtCount: 0, frames: [], shifts: [], tracing: false });
  const now = () => performance.now();
  const log = (type, extra = {}) => nav.log.push({ type, t: now(), path: location.pathname + location.search + location.hash, y: scrollY, ...extra });
  if (opts.uaVisual) {
    try { Object.defineProperty(PopStateEvent.prototype, 'hasUAVisualTransition', { get: () => true, configurable: true }); } catch {}
  }
  if (document.startViewTransition) {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      const t = start(options);
      const types = options && options.types ? [...options.types] : [];
      nav.vt++;
      nav.vtCount++;
      log('vt-start', { types });
      const skipIt = t.skipTransition.bind(t);
      t.skipTransition = () => { log('vt-skip'); skipIt(); };
      t.ready.then(() => log('vt-ready'), () => log('vt-aborted'));
      t.finished.finally(() => { nav.vt--; log('vt-end'); });
      return t;
    };
  }
  addEventListener('popstate', (e) => log('popstate', { ua: !!e.hasUAVisualTransition }), true);
  addEventListener('pageshow', (e) => log('pageshow', { persisted: e.persisted }));
  addEventListener('pagehide', (e) => log('pagehide', { persisted: e.persisted }));
  for (const name of ['route-start', 'route-capture', 'route-settled']) addEventListener(name, () => log(name));
  addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    const tgt = e.target instanceof Element ? e.target.tagName.toLowerCase() + '.' + String(e.target.className).split(' ')[0].slice(-24) : '?';
    log('click', { href: a ? a.getAttribute('href') : null, prevented: e.defaultPrevented, tgt });
  });
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        nav.shifts.push({
          t: entry.startTime, value: entry.value, path: location.pathname,
          sources: (entry.sources || []).slice(0, 3).map((s) => {
            const n = s.node;
            if (!n || !n.tagName) return '?';
            return n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.split(' ')[0] : '');
          }),
        });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {}
  // Frame trace: scroll position, path and whether a transition is running, every frame
  // while a step is being watched.
  const tick = () => {
    if (nav.tracing) {
      const h1 = document.querySelector('main h1');
      nav.frames.push([Math.round(now()), Math.round(scrollY), location.pathname, nav.vt, document.querySelector('[data-object-carry],[data-object-return]') ? 1 : 0, h1 ? h1.textContent.slice(0, 24) : '']);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// In-page: the state a visitor would notice once a step has settled.
function inspect() {
  const html = document.documentElement;
  const header = document.querySelector('body > header');
  const vw = innerWidth, vh = innerHeight;
  const inView = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  };
  const visible = (el) => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    }
    return true;
  };
  // What ground is under the middle of the header, independent of the header's own state.
  const headerTheme = () => {
    if (!header) return null;
    const y = header.getBoundingClientRect().height / 2;
    const hits = document.elementsFromPoint(vw / 2, y).filter((el) => !el.closest('body > header'));
    const host = hits[0] && hits[0].closest('[data-theme], .paper, .night');
    if (!host) return 'dark';
    const t = host.getAttribute('data-theme') || (host.classList.contains('paper') ? 'light' : 'dark');
    return t === 'light' ? 'light' : 'dark';
  };
  const describe = (el) => {
    if (!el) return 'null';
    if (el === document.body) return 'body';
    const label = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (label ? ` "${label}"` : '');
  };
  const focus = document.activeElement;
  const images = [...document.querySelectorAll('main img')].filter((img) => inView(img) && visible(img));
  // Behind an open dialog only the dialog's own pictures matter.
  const imageScope = document.querySelector('dialog[open]') ? 'dialog[open] img' : 'main img';
  const brokenImages = [...document.querySelectorAll(imageScope)].filter((img) => inView(img) && visible(img) && (!img.complete || !img.naturalWidth)).map((img) => (img.currentSrc || img.src).split('/').slice(-2).join('/'));
  const videos = [...document.querySelectorAll('main video')].filter((v) => inView(v) && visible(v)).map((v) => ({
    src: (v.currentSrc || v.querySelector('source')?.src || '').split('/').slice(-2).join('/').split('?')[0],
    paused: v.paused, ready: v.readyState, t: Math.round(v.currentTime * 100) / 100, poster: !!v.poster,
  }));
  const objects = [...document.querySelectorAll('[data-object] img')];
  // Text a visitor should be reading that is still partly transparent after arrival.
  const faded = [...document.querySelectorAll('main h1, main h2, main p, main a, main li')].filter((el) => inView(el)).filter((el) => {
    let o = 1;
    for (let n = el; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
    // Fully transparent slots (form errors waiting for a mistake) are hidden on purpose.
    return o > 0 && o < 0.98;
  }).slice(0, 4).map(describe);
  return {
    path: location.pathname + location.search + location.hash,
    y: Math.round(scrollY),
    maxY: Math.max(0, html.scrollHeight - vh),
    attrs: ['data-route-changing', 'data-case-transition', 'data-route-from-menu', 'data-opening'].filter((a) => html.hasAttribute(a)),
    arrival: html.dataset.routeArrival || null,
    overflow: html.style.overflow || '',
    lenisStopped: html.classList.contains('lenis-stopped'),
    inert: [...document.querySelectorAll('main[inert], body > footer[inert]')].length,
    overlays: document.querySelectorAll('[data-object-carry],[data-object-return]').length,
    dialogs: document.querySelectorAll('dialog[open]').length,
    headerOpen: !!header && header.hasAttribute('data-open'),
    menuHidden: !!document.getElementById('site-menu')?.hidden,
    headerTheme: header?.dataset.theme || null,
    groundTheme: headerTheme(),
    focus: describe(focus),
    focusLost: !focus || !focus.isConnected || focus === document.body || !!focus.closest('[inert],[hidden]'),
    hiddenObjects: objects.filter((img) => img.style.visibility === 'hidden').length,
    objects: objects.length,
    objectsReady: !!document.querySelector('[data-ready]') || null,
    brokenImages,
    images: images.length,
    videos,
    sharedLeft: document.querySelectorAll('[data-shared-case]').length,
    faded,
    title: document.title,
    history: history.length,
  };
}

// ---------------------------------------------------------------- frames
async function frameStats(buffer) {
  const { data, info } = await sharp(buffer).resize(48, 27, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const cells = new Float32Array(info.width * info.height * 3);
  let lum = 0, black = 0, white = 0;
  for (let i = 0, c = 0; i < data.length; i += 3, c += 3) {
    cells[c] = data[i]; cells[c + 1] = data[i + 1]; cells[c + 2] = data[i + 2];
    const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    lum += l;
    if (l < 6) black++;
    if (l > 250) white++;
  }
  const n = info.width * info.height;
  return { cells, lum: lum / n, black: black / n, white: white / n };
}
const distance = (a, b) => {
  let d = 0;
  for (let i = 0; i < a.cells.length; i++) d += Math.abs(a.cells[i] - b.cells[i]);
  return d / a.cells.length;
};

function judgeFrames(frames, settled, pressed = 0) {
  const issues = [];
  if (frames.length < 3) return { issues, summary: `${frames.length} frames` };
  // First frame after the press that visibly differs from the page as it was.
  const startIdx = Math.max(0, frames.findIndex((f) => f.t >= pressed) - 1);
  const firstMotion = frames.slice(startIdx).find((f) => distance(f.stats, frames[startIdx].stats) > 6);
  // One- or two-frame excursions: far from both neighbours, while the neighbours agree.
  for (let i = 1; i < frames.length - 1; i++) {
    const a = frames[i - 1].stats, b = frames[i].stats, c = frames[i + 1].stats;
    if (distance(a, b) > 22 && distance(b, c) > 22 && distance(a, c) < 7) issues.push({ kind: 'blink', at: frames[i].t, frame: i, size: Math.round(distance(a, b)) });
    if (i < frames.length - 2) {
      const d = frames[i + 2].stats;
      if (distance(a, b) > 22 && distance(c, d) > 22 && distance(a, d) < 7 && distance(b, c) < 10) issues.push({ kind: 'blink2', at: frames[i].t, frame: i, size: Math.round(distance(a, b)) });
    }
  }
  // Black areas that neither the start nor the end of the step has (a video or canvas
  // drawn before its first frame, or a snapshot of nothing).
  const edge = Math.max(frames[0].stats.black, settled ? settled.black : frames[frames.length - 1].stats.black);
  frames.forEach((f, i) => {
    if (f.stats.black - edge > 0.04) issues.push({ kind: 'black', at: f.t, frame: i, area: Math.round((f.stats.black - edge) * 100) });
    if (f.stats.white - Math.max(frames[0].stats.white, settled ? settled.white : 0) > 0.25) issues.push({ kind: 'white', at: f.t, frame: i, area: Math.round(f.stats.white * 100) });
  });
  // The last frame drawn should be the page that settled.
  let late = null;
  if (settled) {
    const d = distance(frames[frames.length - 1].stats, settled);
    if (d > 9) late = Math.round(d);
  }
  // When did the picture stop changing?
  const last = frames[frames.length - 1].stats;
  let still = frames[0].t;
  for (let i = frames.length - 1; i >= 0; i--) {
    if (distance(frames[i].stats, last) > 4) { still = frames[Math.min(i + 1, frames.length - 1)].t; break; }
  }
  if (late) issues.push({ kind: 'late-change', size: late });
  const motion = firstMotion ? Math.round(firstMotion.t - pressed) : null;
  return { issues, motion, still: Math.round(still - pressed), summary: `${frames.length} frames, moves at ${motion ?? '-'} ms, still at ${Math.round(still - pressed)} ms` };
}

async function contactSheet(frames, file, marks = new Set()) {
  const max = 36;
  let pick = frames.map((f, i) => i);
  if (pick.length > max) {
    const keep = new Set([0, frames.length - 1, ...marks]);
    for (let k = 0; k < max - keep.size; k++) keep.add(Math.round((k * (frames.length - 1)) / (max - keep.size)));
    pick = [...keep].sort((a, b) => a - b).slice(0, max + marks.size);
  }
  const w = phone ? 160 : 320;
  const h = Math.round((w * size.viewport.height) / size.viewport.width);
  const cols = phone ? 9 : 6;
  const rows = Math.ceil(pick.length / cols);
  const tiles = await Promise.all(pick.map(async (i) => {
    const f = frames[i];
    const img = await sharp(f.buffer).resize(w, h, { fit: 'fill' }).toBuffer();
    const red = marks.has(i);
    const label = Buffer.from(`<svg width="${w}" height="${h}"><rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="${red ? '#ff2a2a' : '#000'}" stroke-width="${red ? 6 : 1}"/><rect x="0" y="${h - 20}" width="74" height="20" fill="rgba(0,0,0,.75)"/><text x="4" y="${h - 6}" font-family="Arial" font-size="13" fill="#fff">${Math.round(f.t)}ms</text></svg>`);
    return sharp(img).composite([{ input: label, top: 0, left: 0 }]).png().toBuffer();
  }));
  await sharp({ create: { width: cols * w, height: rows * h, channels: 3, background: '#777' } })
    .composite(tiles.map((input, k) => ({ input, left: (k % cols) * w, top: Math.floor(k / cols) * h })))
    .jpeg({ quality: 78 }).toFile(file);
}

// ---------------------------------------------------------------- traveller
const results = [];
let browser;

async function launch() {
  if (engine === 'webkit') return webkit.launch({ headless: true });
  // The laptop's own GPU, as for a visitor; --swiftshader falls back to software rendering.
  const gpu = flag('swiftshader') ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'];
  return chromium.launch({ channel: 'chrome', headless: true, ignoreDefaultArgs: ['--disable-back-forward-cache'], args: gpu });
}

class Traveller {
  constructor(name) { this.name = name; this.steps = []; this.marks = {}; this.errors = []; }

  async open(start, opts = {}) {
    const videoDir = engine === 'webkit' && sheets !== 'none' ? path.join(out, '_video', this.name) : null;
    this.ctx = await browser.newContext({
      ...size,
      reducedMotion: opts.reduced ? 'reduce' : 'no-preference',
      ...(videoDir ? { recordVideo: { dir: videoDir, size: { width: Math.min(size.viewport.width, 960), height: Math.round(Math.min(size.viewport.width, 960) * size.viewport.height / size.viewport.width) } } } : {}),
    });
    await this.ctx.addInitScript(instrument, { uaVisual: !!opts.uaVisual });
    this.page = await this.ctx.newPage();
    this.videoStart = Date.now();
    this.page.on('pageerror', (e) => this.errors.push('pageerror: ' + e.message.slice(0, 160)));
    this.page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|404|Content Security Policy/.test(m.text())) this.errors.push('console: ' + m.text().slice(0, 160)); });
    if (engine === 'chrome') {
      this.cdp = await this.ctx.newCDPSession(this.page);
      if (throttle > 1) await this.cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
      this.cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
        this.cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
        if (this.filming) this.filming.push({ data, ts: metadata.timestamp * 1000 });
      });
    }
    await this.page.goto(base + start, { waitUntil: 'load' });
    await this.page.evaluate(() => document.fonts.ready);
    await this.settle(start, { first: true });
    if (start === '/') await this.page.waitForFunction(() => !document.documentElement.hasAttribute('data-opening'), null, { timeout: 8000 }).catch(() => {});
    await this.page.waitForTimeout(400);
  }

  async close() {
    await this.ctx.close().catch(() => {});
  }

  async settle(expected, { first = false, timeout = 9000, since = -1 } = {}) {
    const ok = await this.page.waitForFunction(({ exp, since }) => {
      const html = document.documentElement;
      // A step that changes page has not begun until the site has seen it (WebKit can update the
      // address a few frames before it dispatches popstate).
      if (since >= 0 && !window.__nav.log.slice(since).some((e) => e.type === 'route-start')) return false;
      const here = location.pathname + location.search;
      const want = exp === null ? null : exp.split('#')[0];
      const at = want === null || here === want || location.pathname === want || (want.endsWith('/') && location.pathname.startsWith(want) && location.pathname !== want);
      const done = at && !html.hasAttribute('data-route-changing')
        && !document.querySelector('[data-object-carry],[data-object-return]') && !(window.__nav && window.__nav.vt);
      window.__settleCount = done ? (window.__settleCount || 0) + 1 : 0;
      return window.__settleCount > 8;
    }, { exp: expected, since }, { timeout, polling: 'raf' }).then(() => true, () => false);
    if (!first) await this.page.waitForTimeout(450);
    return ok;
  }

  async scrollTo(target) {
    const page = this.page;
    const y = await page.evaluate((target) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (target === 'deep') return Math.round(max * 0.55);
      if (target === 'bottom') return max;
      if (typeof target === 'number') return Math.min(target, max);
      const el = document.querySelector(target);
      if (!el) return null;
      return Math.max(0, Math.min(max, Math.round(scrollY + el.getBoundingClientRect().top - innerHeight / 2 + el.getBoundingClientRect().height / 2)));
    }, target);
    if (y === null) throw new Error('scroll target not found: ' + target);
    if (!phone) {
      // Real wheel input, so weighted scrolling and hover gating behave as for a visitor.
      await page.mouse.move(size.viewport.width / 2, size.viewport.height / 2);
      for (let i = 0; i < 40; i++) {
        const now = await page.evaluate(() => scrollY);
        const left = y - now;
        if (Math.abs(left) < 3) break;
        await page.mouse.wheel(0, Math.max(-900, Math.min(900, left)));
        await page.waitForTimeout(140);
      }
      await page.waitForFunction(() => { const s = scrollY; return new Promise((r) => setTimeout(() => r(Math.abs(scrollY - s) < 1), 160)); }, null, { timeout: 5000 }).catch(() => {});
      const left = y - (await page.evaluate(() => scrollY));
      if (Math.abs(left) > 3) await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
    } else {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
    }
    await page.waitForTimeout(350);
    return page.evaluate(() => scrollY);
  }

  mark(key) {
    return this.page.evaluate(() => ({ path: location.pathname + location.search + location.hash, y: Math.round(scrollY) })).then((m) => { this.marks[key] = m; return m; });
  }

  async locate(selector, { within } = {}) {
    const box = await this.page.evaluate(({ selector, within }) => {
      const scope = within ? document.querySelector(within) : document;
      const els = scope ? [...scope.querySelectorAll(selector)] : [];
      const el = els.find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; });
      if (!el) return null;
      const r = el.getBoundingClientRect();
      // Never scroll for the fixed header; otherwise bring the target fully on screen.
      if (!el.closest('body > header') && (r.top < 70 || r.bottom > innerHeight - 4)) el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const q = el.getBoundingClientRect();
      return { x: q.left + q.width / 2, y: q.top + Math.min(q.height / 2, 60), w: q.width, h: q.height };
    }, { selector, within });
    if (!box) throw new Error('not found: ' + selector);
    await this.page.waitForTimeout(250);
    // Re-measure after any scroll.
    return this.page.evaluate(({ selector, within }) => {
      const scope = within ? document.querySelector(within) : document;
      const el = [...scope.querySelectorAll(selector)].find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; });
      const q = el.getBoundingClientRect();
      return { x: q.left + q.width / 2, y: q.top + Math.min(q.height / 2, 60) };
    }, { selector, within });
  }

  async press(selector, opts) {
    const { x, y } = await this.locate(selector, opts);
    if (!phone) await this.page.mouse.move(x, y, { steps: 3 });
    this.pressedAt = this.pressedAt ?? Date.now();
    if (phone) await this.page.touchscreen.tap(x, y);
    else await this.page.mouse.click(x, y);
  }

  // Mark a link that is on screen right now (internal, another page) so a scenario can use it
  // without scrolling away from the position it just recorded.
  async tagVisible(filter = 'main a[href^="/"]') {
    return this.page.evaluate((filter) => {
      document.querySelectorAll('[data-travel]').forEach((e) => e.removeAttribute('data-travel'));
      const a = [...document.querySelectorAll(filter)].find((a) => {
        const r = a.getBoundingClientRect();
        const u = new URL(a.href);
        return r.width > 0 && r.top > 80 && r.bottom < innerHeight - 10 && !u.hash && u.pathname !== location.pathname && getComputedStyle(a).visibility !== 'hidden';
      });
      if (!a) return null;
      a.setAttribute('data-travel', '');
      return a.getAttribute('href');
    }, filter);
  }

  async hrefOf(selector) {
    return this.page.evaluate((selector) => {
      const a = [...document.querySelectorAll(selector)].find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
      return a ? a.getAttribute('href') : null;
    }, selector);
  }

  async startFilm() {
    this.filmStart = Date.now();
    this.pressedAt = null;
    await this.page.evaluate(() => { window.__nav.frames = []; window.__nav.tracing = true; window.__nav.stepAt = performance.now(); }).catch(() => {});
    if (engine === 'chrome' && sheets !== 'none') {
      this.filming = [];
      const w = phone ? 390 : 640;
      await this.cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: w, maxHeight: Math.round(w * size.viewport.height / size.viewport.width), everyNthFrame: 1 });
    }
  }

  async stopFilm() {
    let frames = [];
    if (engine === 'chrome' && sheets !== 'none') {
      await this.cdp.send('Page.stopScreencast').catch(() => {});
      frames = (this.filming || []).sort((a, b) => a.ts - b.ts);
      this.filming = null;
      const t0 = frames.length ? Math.min(frames[0].ts, this.filmStart) : this.filmStart;
      frames = frames.map((f) => ({ buffer: Buffer.from(f.data, 'base64'), t: f.ts - this.filmStart }));
      void t0;
    }
    const trace = await this.page.evaluate(() => { window.__nav.tracing = false; return { frames: window.__nav.frames, at: window.__nav.stepAt }; }).catch(() => ({ frames: [], at: 0 }));
    return { frames, trace, window: [this.filmStart - this.videoStart, Date.now() - this.videoStart] };
  }

  // One visitor action and everything we expect afterwards.
  async step(label, action, expect) {
    const before = await this.page.evaluate(() => ({ y: Math.round(scrollY), path: location.pathname + location.search, history: history.length, log: window.__nav.log.length, shifts: window.__nav.shifts.length, vtCount: window.__nav.vtCount })).catch(() => ({ y: 0, path: '', history: 0, log: 0, shifts: 0, vtCount: 0 }));
    // Same-document steps (sections, filters, dialogs) and full loads do not start a route.
    const changesPage = expect.path !== null && expect.path.split('#')[0] !== before.path && !expect.noRoute;
    await this.startFilm();
    const t0 = Date.now();
    let actionError = null;
    try { await action(this.page); } catch (e) { actionError = e.message.split('\n')[0]; }
    const settled = await this.settle(expect.path, { timeout: expect.timeout ?? 9000, since: changesPage ? before.log : -1 });
    const settleMs = Date.now() - t0;
    // Watch a little longer for late layout shifts and media; a glide has to finish first.
    await this.page.waitForTimeout(expect.linger ?? 700);
    if (expect.glide) await this.page.waitForFunction(() => new Promise((r) => { const y = scrollY; setTimeout(() => r(Math.abs(scrollY - y) < 1), 250); }), null, { timeout: 3000, polling: 50 }).catch(() => {});
    const film = await this.stopFilm();
    let state;
    try { state = await this.page.evaluate(inspect); } catch (e) { state = { error: e.message }; }
    const extra = await this.page.evaluate(({ log, shifts }) => ({ log: window.__nav.log.slice(log), shifts: window.__nav.shifts.slice(shifts), vtCount: window.__nav.vtCount }), before).catch(() => ({ log: [], shifts: [], vtCount: 0 }));
    let shot = null;
    try { shot = await this.page.screenshot({ type: 'jpeg', quality: 70 }); } catch {}
    const problems = [];
    const notes = [];
    if (actionError) problems.push('action failed: ' + actionError);
    if (!settled) problems.push('did not settle on ' + expect.path + ' (at ' + state.path + ')');
    // Address
    if (state.path !== undefined && expect.path !== null && !(expect.path.endsWith('/') && state.path.startsWith(expect.path) && state.path !== expect.path)) {
      const want = expect.path;
      const here = want.includes('#') ? state.path : state.path.split('#')[0];
      if (here !== want && state.path.split('?')[0].split('#')[0] !== want) problems.push(`address ${state.path}, wanted ${want}`);
    }
    // Scroll
    const tol = expect.tolerance ?? 6;
    if (expect.scroll === 'top' && state.y > tol) problems.push(`scroll ${state.y}, wanted top`);
    if (expect.scroll === 'restore') {
      const m = this.marks[expect.mark];
      const want = Math.min(m.y, state.maxY);
      if (Math.abs(state.y - want) > tol) problems.push(`scroll ${state.y}, wanted ${want} (${expect.mark})`);
    }
    if (expect.scroll === 'hash') {
      const off = await this.page.evaluate((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        const max = document.documentElement.scrollHeight - innerHeight;
        const want = Math.min(max, Math.max(0, scrollY + el.getBoundingClientRect().top - pad - margin));
        return Math.round(scrollY - want);
      }, expect.hash);
      if (off === null) problems.push('hash target missing: ' + expect.hash);
      else if (Math.abs(off) > 12) problems.push(`hash ${expect.hash} off by ${off}px`);
    }
    // Leftovers
    if (state.attrs?.length) problems.push('html still has ' + state.attrs.join(', '));
    if (state.overflow === 'hidden' && !expect.locked) problems.push('scroll still locked (overflow hidden)');
    if (state.lenisStopped && !expect.locked) problems.push('weighted scrolling still stopped');
    if (state.inert && !expect.locked) problems.push('main or footer still inert');
    if (state.overlays) problems.push(state.overlays + ' object overlay left on screen');
    if (state.dialogs && !expect.dialog) problems.push('dialog left open');
    if (state.headerOpen && !expect.menu) problems.push('menu left open');
    if (state.sharedLeft) problems.push(state.sharedLeft + ' shared transition names left behind');
    if (!expect.menu && !expect.dialog && state.headerTheme && state.groundTheme && state.headerTheme !== state.groundTheme) problems.push(`header ${state.headerTheme} over ${state.groundTheme} ground`);
    if (state.hiddenObjects) problems.push(state.hiddenObjects + ' work objects left hidden');
    if (state.brokenImages?.length) problems.push('images not loaded: ' + state.brokenImages.slice(0, 3).join(', '));
    if (state.faded?.length) problems.push('still faded: ' + state.faded.join(' | '));
    if (state.focusLost && expect.focus !== 'any') notes.push('focus on ' + state.focus);
    for (const v of state.videos || []) if (v.ready < 2 && !v.poster) problems.push('video without picture: ' + v.src);
    // Histories
    if (expect.historyDelta !== undefined && state.history - before.history !== expect.historyDelta) problems.push(`history grew by ${state.history - before.history}, wanted ${expect.historyDelta}`);
    // Transitions that should not run
    const vts = extra.log.filter((e) => e.type === 'vt-start');
    if (expect.noTransition && vts.length) problems.push('ran a page transition after the browser had already shown the page: ' + vts.map((v) => v.types.join('+')).join(', '));
    // Layout shift after the step settled
    const settleAt = film.trace.at + settleMs;
    const late = extra.shifts.filter((s) => s.t > settleAt - 50);
    const lateSum = late.reduce((a, s) => a + s.value, 0);
    if (lateSum > 0.005) problems.push(`late layout shift ${lateSum.toFixed(3)} (${[...new Set(late.flatMap((s) => s.sources))].slice(0, 3).join(', ')})`);
    // Scroll trace: visible jumps (no transition covering them) after the address changed.
    const jumps = [];
    const fr = film.trace.frames;
    for (let i = 1; i < fr.length; i++) {
      const [t, y, p, vt, cover, h] = fr[i];
      const [, py, pp, , , ph] = fr[i - 1];
      // A jump with the same page on screen before and after it is one the visitor saw.
      if (Math.abs(y - py) > 90 && !vt && !cover && h === ph && !expect.glide) jumps.push({ t: Math.round(t - film.trace.at), from: py, to: y, path: p, prev: pp });
    }
    if (jumps.length) problems.push('visible scroll jump: ' + jumps.slice(0, 2).map((j) => `${j.from}->${j.to} at ${j.t}ms on ${j.path}`).join('; '));
    // Frames
    let frameNote = '';
    let record_motion = null, record_still = null;
    let flagged = new Set();
    if (film.frames.length) {
      for (const f of film.frames) f.stats = await frameStats(f.buffer);
      const settledStats = shot ? await frameStats(shot) : null;
      const verdict = judgeFrames(film.frames, settledStats, this.pressedAt ? this.pressedAt - this.filmStart : 0);
      frameNote = verdict.summary;
      record_motion = verdict.motion;
      record_still = verdict.still;
      for (const issue of verdict.issues) {
        if (issue.kind === 'late-change') {
          // A recording or scene that keeps playing changes the picture by design.
          const moving = (state.videos || []).some((v) => !v.paused) || state.path.split('?')[0] === '/';
          if (!moving || issue.size > 30) problems.push(`last drawn frame differs from the settled page by ${issue.size}`);
        }
        else {
          problems.push(`${issue.kind} at ${Math.round(issue.at)}ms` + (issue.area ? ` (${issue.area}% of screen)` : '') + (issue.size ? ` (size ${issue.size})` : ''));
          flagged.add(issue.frame);
        }
      }
    }
    const record = {
      scenario: this.name, step: label, ok: problems.length === 0, problems, notes,
      settleMs, frames: frameNote, motion: record_motion, still: record_still, y: state.y, path: state.path, focus: state.focus,
      transitions: vts.map((v) => v.types.join('+')),
      events: verbose ? extra.log.map((e) => `${Math.round(e.t - film.trace.at)} ${e.type}${e.types ? ':' + e.types.join('+') : ''}${e.ua ? ' ua' : ''}${e.persisted !== undefined ? ' persisted=' + e.persisted : ''}${e.type === 'click' ? ` ${e.href} ${e.tgt}${e.prevented ? ' prevented' : ''}` : ''} ${e.path} y${e.y}`) : undefined,
    };
    const slug = `${this.name}--${label}`.replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
    if (film.frames.length && (sheets === 'all' || (sheets === 'flagged' && problems.length))) {
      await contactSheet(film.frames, path.join(out, slug + '.jpg'), flagged);
      record.sheet = slug + '.jpg';
    }
    if (engine === 'webkit' && sheets !== 'none') record.videoWindow = film.window;
    this.steps.push(record);
    results.push(record);
    const tag = record.ok ? 'ok  ' : 'FAIL';
    console.log(`${tag} ${this.name} / ${label}  ${settleMs}ms ${frameNote}${record.transitions.length ? ' [' + record.transitions.join(', ') + ']' : ''}${problems.length ? '\n       - ' + problems.join('\n       - ') : ''}${notes.length && verbose ? '\n       . ' + notes.join('; ') : ''}`);
    if (verbose && record.events) console.log('       ' + record.events.join('\n       '));
    return state;
  }

  back(label, expect) { return this.step(label, (page) => { this.pressedAt = Date.now(); return page.evaluate(() => history.back()); }, expect); }
  forward(label, expect) { return this.step(label, (page) => { this.pressedAt = Date.now(); return page.evaluate(() => history.forward()); }, expect); }
  click(label, selector, expect, opts) { return this.step(label, () => this.press(selector, opts), expect); }
  // Bring the link on screen, record the position the visitor leaves from, then click.
  async clickFrom(label, selector, markKey, expect, opts) {
    await this.locate(selector, opts);
    await this.page.waitForTimeout(150);
    await this.mark(markKey);
    return this.step(label, () => this.press(selector, opts), expect);
  }
}

// ---------------------------------------------------------------- scenarios
// Tag a /work card whose top is in the upper part of the screen after scrolling to it.
async function pickCard(t, nth = 2) {
  await t.scrollTo(`main li[data-sectors]:nth-child(${nth}) [data-case-card]`);
  return t.page.evaluate(() => {
    document.querySelectorAll('[data-travel]').forEach((e) => e.removeAttribute('data-travel'));
    const cards = [...document.querySelectorAll('main li[data-sectors] [data-case-card]')].filter((c) => c.getBoundingClientRect().height);
    const c = cards.find((c) => { const r = c.getBoundingClientRect(); return r.top > 110 && r.top < innerHeight * 0.6; })
      || cards.find((c) => { const r = c.getBoundingClientRect(); return r.bottom > 140 && r.top < innerHeight - 140; });
    c.querySelector('h3 a').setAttribute('data-travel', '');
    return c.querySelector('[data-case-preview]').dataset.casePreview;
  });
}
const scenarios = [];
let currentGroup = 'pages';
const scenario = (name, start, run, when = () => true) => scenarios.push({ name, start, run, when, group: currentGroup });

// A trip forward through one entry point, then Back and Forward.
function trip(name, start, selector, dest, { prepare, within, destScroll = 'top', hash, when } = {}) {
  scenario(name, start, async (t) => {
    if (prepare) await prepare(t);
    // Put the link on screen first, so the position recorded is the one the visitor left from.
    await t.locate(selector, { within });
    await t.page.waitForTimeout(200);
    await t.mark('from');
    if (!dest) dest = await t.hrefOf(selector);
    await t.click('forward', selector, { path: dest, scroll: hash ? 'hash' : destScroll, hash, glide: !!hash }, { within });
    await t.mark('to');
    await t.back('back', { path: t.marks.from.path.split('#')[0], scroll: 'restore', mark: 'from', glide: !!hash });
    await t.forward('forward again', { path: dest, scroll: 'restore', mark: 'to', glide: !!hash });
  }, when);
}

const cases = ['tax-relief-counsel', 'endorphins', 'physiomax', 'kinetikare', 'folio', 'travel-journal', 'techniques-combat', 'wedding'];
const deep = (t) => t.scrollTo('deep');

// Groups keep each run under ten minutes: --group=chrome|home|work|cases|pages|fast
currentGroup = 'chrome';
// Header, logo and phone menu
trip('header-work-from-about', '/about', 'body > header nav a[href="/work"]', '/work', { when: () => wide });
trip('header-pricing-from-case-deep', '/work/endorphins', 'body > header nav a[href="/pricing"]', '/pricing', { prepare: deep, when: () => wide });
trip('header-services-from-home', '/', 'body > header nav a[href="/services"]', '/services', { when: () => wide });
trip('header-book-from-work-deep', '/work', 'body > header a[href="/book"]', '/book', { prepare: deep });
trip('logo-from-pricing-deep', '/pricing', 'body > header [data-home-link]', '/', { prepare: deep });
scenario('menu-to-pricing', '/about', async (t) => {
  await deep(t);
  await t.mark('from');
  await t.click('open menu', 'body > header button[aria-controls="site-menu"]', { path: '/about', scroll: 'restore', mark: 'from', menu: true, locked: true, focus: 'any' });
  await t.click('menu link', '#site-menu a[href="/pricing"]', { path: '/pricing', scroll: 'top' });
  await t.mark('to');
  await t.back('back', { path: '/about', scroll: 'restore', mark: 'from' });
  await t.forward('forward again', { path: '/pricing', scroll: 'restore', mark: 'to' });
}, () => !wide);
scenario('menu-project-art', '/services', async (t) => {
  await t.mark('from');
  await t.click('open menu', 'body > header button[aria-controls="site-menu"]', { path: '/services', scroll: 'restore', mark: 'from', menu: true, locked: true, focus: 'any' });
  await t.page.waitForTimeout(500);
  await t.click('menu project', '#site-menu a[data-project-link="techniques-combat"]', { path: '/work/techniques-combat', scroll: 'top' });
  await t.back('back', { path: '/services', scroll: 'restore', mark: 'from' });
}, () => !wide);
scenario('menu-open-then-back', '/pricing', async (t) => {
  await t.click('open menu', 'body > header button[aria-controls="site-menu"]', { path: '/pricing', scroll: 'top', menu: true, locked: true, focus: 'any' });
  await t.click('menu about', '#site-menu a[href="/about"]', { path: '/about', scroll: 'top' });
  await deep(t);
  await t.mark('about');
  await t.click('open menu again', 'body > header button[aria-controls="site-menu"]', { path: '/about', scroll: 'restore', mark: 'about', menu: true, locked: true, focus: 'any' });
  await t.back('browser back with menu open', { path: '/pricing', scroll: 'top' });
  await t.forward('forward to about', { path: '/about', scroll: 'restore', mark: 'about' });
}, () => !wide);

// Home hero and Selected work
currentGroup = 'home';
trip('hero-project-link', '/', '[data-scene] [class*="credit"] a', null, {});
scenario('hero-picker-then-link', '/', async (t) => {
  await t.press('[data-project-picker] button[data-choice="folio"]');
  await t.page.waitForTimeout(900);
  await t.mark('from');
  await t.click('project link', '[data-scene] [class*="credit"] a', { path: '/work/folio', scroll: 'top' });
  await t.mark('to');
  await t.back('back', { path: '/', scroll: 'restore', mark: 'from' });
  const project = await t.page.locator('[data-choice][aria-checked="true"]').getAttribute('data-choice');
  if (project !== 'folio') throw new Error('Featured project after Back is ' + project);
  await t.forward('forward again', { path: '/work/folio', scroll: 'restore', mark: 'to' });
});
scenario('selected-work-card', '/', async (t) => {
  await t.scrollTo('#selected-work [data-case-card]');
  await t.mark('from');
  const slug = await t.page.evaluate(() => {
    const cards = [...document.querySelectorAll('#selected-work [data-case-card] a[data-case-preview]')];
    const a = cards.find((c) => { const r = c.getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight; }) || cards[0];
    a.setAttribute('data-travel', '');
    return a.dataset.casePreview;
  });
  await t.click('card', 'a[data-travel]', { path: '/work/' + slug, scroll: 'top' });
  await t.mark('to');
  await t.back('back', { path: '/', scroll: 'restore', mark: 'from' });
  await t.forward('forward again', { path: '/work/' + slug, scroll: 'restore', mark: 'to' });
});
trip('home-section-link', '/', '[data-scene] a[data-section-link]', '/#selected-work', { hash: 'selected-work' });
scenario('home-first-look', '/', async (t) => {
  // Exercise the form push and report scroll without requesting a real site.
  // The address validator rejects .local before making any network request.
  const field = 'form[data-track="home-look"] input[name="url"]';
  await t.scrollTo(field);
  await t.page.fill(field, 'demo.local?discard=1#fragment');
  await t.mark('form');
  const path = '/look?url=demo.local';
  await t.step('submit', page => page.press(field, 'Enter'), { path, scroll: 'any', noRoute: true, glide: true });
  await t.mark('report');
  await t.back('back to form', { path: '/', scroll: 'restore', mark: 'form' });
  if (await t.page.inputValue(field) !== 'demo.local') throw new Error('First look address was not restored safely');
  await t.forward('forward to report', { path, scroll: 'restore', mark: 'report' });
}, () => ['localhost', '127.0.0.1'].includes(new URL(base).hostname));

// /work
currentGroup = 'work';
scenario('work-card', '/work', async (t) => {
  const slug = await pickCard(t, 3);
  await t.mark('from');
  await t.click('card', '[data-travel]', { path: '/work/' + slug, scroll: 'top' });
  await t.mark('to');
  await t.back('back', { path: '/work', scroll: 'restore', mark: 'from' });
  await t.forward('forward again', { path: '/work/' + slug, scroll: 'restore', mark: 'to' });
  await t.back('back again', { path: '/work', scroll: 'restore', mark: 'from' });
});
scenario('work-filter-card', '/work', async (t) => {
  await t.step('filter clinics', page => page.selectOption('[data-work-filter] select', 'clinics'), { path: '/work?filter=clinics', scroll: 'any', glide: true, noRoute: true });
  await t.scrollTo('main li[data-sectors]:not([hidden]) [data-case-card]');
  await t.mark('from');
  const slug = await t.page.evaluate(() => {
    const c = [...document.querySelectorAll('main li[data-sectors] [data-case-card]')].find((c) => { const r = c.getBoundingClientRect(); return r.height && r.top > 60 && r.top < innerHeight * 0.7; });
    c.querySelector('a').setAttribute('data-travel', '');
    return c.querySelector('[data-case-preview]').dataset.casePreview;
  });
  await t.click('card', '[data-travel]', { path: '/work/' + slug, scroll: 'top' });
  await t.back('back', { path: '/work?filter=clinics', scroll: 'restore', mark: 'from' });
  const filter = await t.page.locator('[data-work-filter] select').inputValue();
  if (filter !== 'clinics') results.push({ scenario: 'work-filter-card', step: 'filter kept', ok: false, problems: ['filter after Back is ' + filter] });
});
scenario('work-object', '/work', async (t) => {
  await t.mark('from');
  await t.click('object', 'main [data-object="kinetikare"]', { path: '/work/kinetikare', scroll: 'top', timeout: 12000 });
  await t.mark('to');
  await t.back('back', { path: '/work', scroll: 'restore', mark: 'from', timeout: 12000 });
  await t.forward('forward again', { path: '/work/kinetikare', scroll: 'restore', mark: 'to' });
  await t.back('back again', { path: '/work', scroll: 'restore', mark: 'from' });
});
scenario('work-object-glove', '/work', async (t) => {
  await t.mark('from');
  await t.click('object', 'main [data-object="techniques-combat"]', { path: '/work/techniques-combat', scroll: 'top', timeout: 12000 });
  await t.back('back', { path: '/work', scroll: 'restore', mark: 'from', timeout: 12000 });
});
trip('work-measured-hash', '/work', 'main a[href="/work/physiomax#case-measured"]', '/work/physiomax#case-measured', { hash: 'case-measured' });

// Case pages
currentGroup = 'cases';
for (const slug of ['endorphins', 'folio', 'wedding']) {
  scenario('next-case-' + slug, '/work/' + slug, async (t) => {
    await t.scrollTo('[data-case-next]');
    const next = await t.page.evaluate(() => document.querySelector('[data-case-next] [data-case-preview]').dataset.casePreview);
    await t.clickFrom('next case', '[data-case-next] a', 'from', { path: '/work/' + next, scroll: 'top' });
    await t.mark('to');
    await t.back('back', { path: '/work/' + (await t.marks.from.path.split('/').pop()), scroll: 'restore', mark: 'from' });
    await t.forward('forward again', { path: '/work/' + next, scroll: 'restore', mark: 'to' });
  });
}
scenario('previous-case', '/work/physiomax', async (t) => {
  await t.scrollTo('nav[aria-label="More case studies"]');
  await t.clickFrom('previous', 'nav[aria-label="More case studies"] a[href^="/work/"]:not([href="/work"])', 'from', { path: '/work/endorphins', scroll: 'top' });
  await t.back('back', { path: '/work/physiomax', scroll: 'restore', mark: 'from' });
});
scenario('case-back-link', '/work', async (t) => {
  const slug = await pickCard(t, 2);
  await t.click('card', '[data-travel]', { path: '/work/' + slug, scroll: 'top' });
  await t.click('"Case studies" link in the case', 'main article header a[href="/work"]', { path: '/work', scroll: 'top' });
  await t.back('back to case', { path: '/work/' + slug, scroll: 'top' });
});
scenario('case-contents-hash', '/work/endorphins', async (t) => {
  await t.clickFrom('contents link', 'nav[aria-label="Case contents"] a[href="#case-shipped"]', 'from', { path: '/work/endorphins#case-shipped', scroll: 'hash', hash: 'case-shipped', glide: true });
  await t.back('back', { path: '/work/endorphins', scroll: 'restore', mark: 'from', glide: true });
  await t.forward('forward', { path: '/work/endorphins#case-shipped', scroll: 'hash', hash: 'case-shipped', glide: true });
});
scenario('case-related-service', '/work/endorphins', async (t) => {
  await t.scrollTo('nav[aria-label="Related services and reading"]');
  await t.mark('from');
  const href = await t.page.evaluate(() => document.querySelector('nav[aria-label="Related services and reading"] a[href^="/services#"]').getAttribute('href'));
  await t.click('related service', `nav[aria-label="Related services and reading"] a[href="${href}"]`, { path: href, scroll: 'hash', hash: href.split('#')[1] });
  await t.back('back', { path: '/work/endorphins', scroll: 'restore', mark: 'from' });
  await t.forward('forward', { path: href, scroll: 'hash', hash: href.split('#')[1] });
});
scenario('case-gallery-back', '/work', async (t) => {
  await t.page.evaluate(() => document.querySelector('main a[href="/work/endorphins"]').setAttribute('data-travel', ''));
  await t.click('to case', '[data-travel]', { path: '/work/endorphins', scroll: 'top' });
  await t.scrollTo('[data-zoom]');
  await t.click('open gallery', '[data-zoom]', { path: '/work/endorphins', scroll: 'any', dialog: true, locked: true, focus: 'any', glide: true });
  await t.page.waitForTimeout(600);
  await t.back('browser back with gallery open', { path: '/work', scroll: 'any' });
  await t.forward('forward', { path: '/work/endorphins', scroll: 'any' });
});

// Notes, footer, booking, other pages
currentGroup = 'pages';
scenario('notes-card', '/notes', async (t) => {
  const href = await t.page.evaluate(() => document.querySelector('main a[href^="/notes/"]').getAttribute('href'));
  await t.clickFrom('note', `main a[href="${href}"]`, 'from', { path: href, scroll: 'top' });
  await t.mark('to');
  await t.scrollTo('deep');
  await t.mark('deep');
  await t.back('back', { path: '/notes', scroll: 'restore', mark: 'from' });
  await t.forward('forward again', { path: href, scroll: 'restore', mark: 'deep' });
  await t.click('logo home', 'body > header [data-home-link]', { path: '/', scroll: 'top' });
});
scenario('note-intext-link', '/notes/new-patients-from-website-and-ads', async (t) => {
  const href = await t.page.evaluate(() => {
    const a = [...document.querySelectorAll('main article a[href^="/"]:not([href^="/notes"])')].find((a) => !a.closest('header, nav'));
    if (!a) return null;
    a.setAttribute('data-travel', '');
    return a.getAttribute('href');
  });
  if (!href) return;
  await t.scrollTo('[data-travel]');
  await t.mark('from');
  await t.click('in-text link', '[data-travel]', { path: href, scroll: href.includes('#') ? 'hash' : 'top', hash: href.split('#')[1] });
  await t.back('back', { path: '/notes/new-patients-from-website-and-ads', scroll: 'restore', mark: 'from' });
});
trip('footer-notes-from-about', '/about', 'footer a[href="/notes"]', '/notes', { prepare: (t) => t.scrollTo('bottom') });
trip('footer-privacy-from-services', '/services', 'footer a[href="/privacy"]', '/privacy', { prepare: (t) => t.scrollTo('bottom') });
trip('footer-case-from-pricing', '/pricing', 'footer a[href="/work/folio"]', '/work/folio', { prepare: (t) => t.scrollTo('bottom') });
trip('call-band-to-book', '/about', 'a[data-call-link]', '/book', { prepare: (t) => t.scrollTo('a[data-call-link]') });
trip('services-intext-to-work', '/services', 'main a[href^="/work?filter="]', null, {});
trip('notes-to-look', '/notes', 'main a[href^="/look"]', '/look', {});
trip('ai-to-folio', '/ai', 'main a[href^="/work/folio"]', '/work/folio', {});
scenario('not-found-home', '/no-such-page', async (t) => {
  await t.click('home link', 'main a[href="/"]', { path: '/', scroll: 'top' });
  // Next loads an unknown address again as a document rather than restoring it.
  await t.back('back', { path: '/no-such-page', scroll: 'top', noRoute: true });
});

// Fast repeats
currentGroup = 'fast';
scenario('back-during-transition', '/services', async (t) => {
  await deep(t);
  const href = await t.tagVisible();
  await t.mark('from');
  // Back once the address has changed, while the new page is still animating in.
  await t.step('click then Back during the animation', async (page) => {
    await t.press('[data-travel]');
    await page.waitForFunction((h) => location.pathname + location.search === h, href, { timeout: 4000 });
    await page.waitForTimeout(60);
    await page.evaluate(() => history.back());
  }, { path: '/services', scroll: 'restore', mark: 'from', timeout: 10000 });
});
scenario('back-during-case-open', '/work', async (t) => {
  const slug = await pickCard(t, 2);
  await t.locate('[data-travel]');
  await t.mark('from');
  await t.step('card then Back during the animation', async (page) => {
    await t.press('[data-travel]');
    await page.waitForFunction((s) => location.pathname === '/work/' + s, slug, { timeout: 4000 });
    await page.waitForTimeout(60);
    await page.evaluate(() => history.back());
  }, { path: '/work', scroll: 'restore', mark: 'from', timeout: 10000 });
});
scenario('back-during-object', '/work', async (t) => {
  await t.mark('from');
  await t.step('object then Back during the landing', async (page) => {
    await t.press('main [data-object="folio"]');
    await page.waitForFunction(() => location.pathname === '/work/folio', null, { timeout: 5000 });
    await page.waitForTimeout(80);
    await page.evaluate(() => history.back());
  }, { path: '/work', scroll: 'restore', mark: 'from', timeout: 12000 });
});
scenario('double-click', '/about', async (t) => {
  await t.step('two quick clicks on one link', async (page) => {
    const { x, y } = await t.locate('footer a[href="/notes"]');
    if (phone) { await page.touchscreen.tap(x, y); await page.waitForTimeout(90); await page.touchscreen.tap(x, y).catch(() => {}); }
    else await page.mouse.dblclick(x, y);
  }, { path: '/notes', scroll: 'top', historyDelta: 1 });
  await t.back('back', { path: '/about', scroll: 'any' });
});
scenario('two-links-quickly', '/services', async (t) => {
  await t.mark('from');
  // Both targets measured first, so the second click really comes 90 ms after the first.
  const a = await t.locate(wide ? 'body > header nav a[href="/pricing"]' : 'footer a[href="/pricing"]');
  const b = await t.locate(wide ? 'body > header nav a[href="/about"]' : 'footer a[href="/about"]');
  const hit = (p) => phone ? t.page.touchscreen.tap(p.x, p.y) : t.page.mouse.click(p.x, p.y);
  await t.step('Pricing then About 90ms later', async (page) => {
    t.pressedAt = Date.now();
    await hit(a);
    await page.waitForTimeout(90);
    await hit(b);
  }, { path: '/about', scroll: 'top' });
  await t.back('back', { path: null, scroll: 'any' });
});
scenario('click-on-arrival', '/about', async (t) => {
  await t.step('click a link the moment the page arrives', async (page) => {
    await t.press('footer a[href="/notes"]');
    // As soon as the new page is on screen: the transition is ready and still animating.
    await page.waitForFunction(() => location.pathname === '/notes' && window.__nav.log.some((e) => e.type === 'vt-ready' && e.path === '/notes'), null, { timeout: 4000 });
    await page.waitForTimeout(120);
    const { x, y } = await page.evaluate(() => {
      const a = document.querySelector('main a[href^="/notes/"]');
      const r = a.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: Math.max(r.top + 10, Math.min(r.top + r.height / 2, innerHeight - 10)) };
    });
    if (phone) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
  }, { path: '/notes/', scroll: 'top', timeout: 10000, focus: 'any', glide: true });
});
scenario('back-twice', '/pricing', async (t) => {
  await deep(t);
  let href = await t.tagVisible();
  if (!href) { await t.scrollTo('main a[href="/book"], main a[href^="/work"]'); href = await t.tagVisible(); }
  await t.clickFrom('to a page from mid-pricing', '[data-travel]', 'pricing', { path: href, scroll: 'top' });
  await t.click('to about', 'footer a[href="/about"]', { path: '/about', scroll: 'top' });
  await t.step('Back twice quickly', async (page) => {
    await page.evaluate(() => history.back());
    await page.waitForTimeout(80);
    await page.evaluate(() => history.back());
  }, { path: '/pricing', scroll: 'restore', mark: 'pricing', timeout: 10000 });
  await t.step('Forward twice quickly', async (page) => {
    await page.evaluate(() => history.forward());
    await page.waitForTimeout(80);
    await page.evaluate(() => history.forward());
  }, { path: '/about', scroll: 'any', timeout: 10000 });
});
scenario('reload-then-back', '/work', async (t) => {
  await deep(t);
  await t.mark('from');
  const href = await t.tagVisible();
  await t.click('to a case', '[data-travel]', { path: href, scroll: 'top' });
  await t.step('reload', (page) => page.reload({ waitUntil: 'load' }), { path: href, scroll: 'top' });
  await t.back('back after reload', { path: '/work', scroll: 'restore', mark: 'from', timeout: 12000, noRoute: true });
});
scenario('ua-swipe-back', '/services', async (t) => {
  await deep(t);
  await t.mark('from');
  const href = await t.tagVisible();
  await t.click('forward', '[data-travel]', { path: href, scroll: 'top' });
  await t.back('swipe back (browser already showed the page)', { path: '/services', scroll: 'restore', mark: 'from', noTransition: true });
  await t.forward('swipe forward', { path: href, scroll: 'top', noTransition: true });
}, () => true);
scenario('bfcache-return', '/work', async (t) => {
  await deep(t);
  await t.mark('from');
  await t.step('leave the site', (page) => page.goto(base + '/robots.txt', { waitUntil: 'load' }), { path: '/robots.txt', scroll: 'any', noRoute: true });
  await t.step('Back into the site', (page) => page.goBack({ waitUntil: 'commit' }), { path: '/work', scroll: 'restore', mark: 'from', noRoute: true });
  const persisted = await t.page.evaluate(() => window.__nav.log.filter((e) => e.type === 'pageshow').map((e) => e.persisted));
  console.log('       pageshow persisted: ' + JSON.stringify(persisted));
  await t.click('then a card', 'main li[data-sectors] [data-case-card] a', { path: null, scroll: 'top' });
});

// Interface states that link one view to the next, filmed for review (--group=ui --sheets=all)
currentGroup = 'ui';
scenario('ui-menu', '/services', async (t) => {
  await t.click('open menu', 'body > header button[aria-controls="site-menu"]', { path: '/services', scroll: 'any', menu: true, locked: true, focus: 'any' });
  await t.step('close with Escape', (page) => page.keyboard.press('Escape'), { path: '/services', scroll: 'any', focus: 'any' });
}, () => !wide);
scenario('ui-gallery', '/work/endorphins', async (t) => {
  await t.scrollTo('[data-zoom]');
  await t.click('open gallery', '[data-zoom]', { path: '/work/endorphins', scroll: 'any', dialog: true, locked: true, focus: 'any', glide: true });
  await t.step('next image', (page) => page.keyboard.press('ArrowRight'), { path: '/work/endorphins', scroll: 'any', dialog: true, locked: true, focus: 'any', glide: true });
  await t.step('close', (page) => page.keyboard.press('Escape'), { path: '/work/endorphins', scroll: 'any', focus: 'any', glide: true });
});
scenario('ui-filter', '/work', async (t) => {
  await t.step('clinics', page => page.selectOption('[data-work-filter] select', 'clinics'), { path: '/work?filter=clinics', scroll: 'any', glide: true, noRoute: true });
  await t.step('websites', page => page.selectOption('[data-work-filter] select', 'websites'), { path: '/work?filter=websites', scroll: 'any', glide: true, noRoute: true });
  await t.step('in the ad account', page => page.selectOption('[data-work-filter] select', 'ads'), { path: '/work?filter=ads', scroll: 'any', glide: true, noRoute: true });
  await t.step('all cases', page => page.selectOption('[data-work-filter] select', 'all'), { path: '/work', scroll: 'any', glide: true, noRoute: true });
});
scenario('ui-before-after', '/work/endorphins', async (t) => {
  await t.scrollTo('[class*="stage"] input[type="range"]');
  const box = await t.page.evaluate(() => {
    const st = document.querySelector('input[type="range"]').parentElement;
    st.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = st.getBoundingClientRect();
    return { x: r.left + r.width * 0.85, y: r.top + r.height / 2 };
  });
  await t.page.waitForTimeout(300);
  await t.step('tap near the right edge', async (page) => { t.pressedAt = Date.now(); if (phone) await page.touchscreen.tap(box.x, box.y); else await page.mouse.click(box.x, box.y); }, { path: '/work/endorphins', scroll: 'any', glide: true });
});
scenario('ui-disclosure', '/pricing', async (t) => {
  await t.click('open what is included', 'details[data-disclosure] summary', { path: '/pricing', scroll: 'any', glide: true });
});

// ---------------------------------------------------------------- run
const special = { 'ua-swipe-back': { uaVisual: true } };
const failures = [];
browser = await launch();
const started = Date.now();
// A hung page (seen once in WebKit on the home scene) must never hold the shared queue: each
// scenario gets two minutes, and the whole run stops starting new ones after nine.
const budget = Number(arg('budget', '540')) * 1000;
const watchdog = (ms, label) => new Promise((_, reject) => setTimeout(() => reject(new Error(label)), ms).unref());
try {
  for (const s of scenarios) {
    if (!s.when()) continue;
    if (Date.now() - started > budget) {
      results.push({ scenario: s.name, step: 'run', ok: false, problems: ['not run: time budget spent'] });
      console.log(`SKIP ${s.name} (time budget)`);
      continue;
    }
    if (only && !only.test(s.name)) continue;
    if (group && !group.split(',').includes(s.group)) continue;
    if (skip && skip.test(s.name)) continue;
    const t = new Traveller(s.name);
    try {
      await Promise.race([
        (async () => { await t.open(s.start, special[s.name]); await s.run(t); })(),
        watchdog(120000, 'scenario took over two minutes (page hung?)'),
      ]);
    } catch (e) {
      const record = { scenario: s.name, step: 'run', ok: false, problems: ['crashed: ' + e.message.split('\n')[0]] };
      results.push(record);
      console.log(`FAIL ${s.name} / run\n       - ${record.problems[0]}`);
    }
    if (t.errors.length) {
      const record = { scenario: s.name, step: 'errors', ok: false, problems: [...new Set(t.errors)].slice(0, 4) };
      results.push(record);
      console.log(`FAIL ${s.name} / errors\n       - ${record.problems.join('\n       - ')}`);
    }
    await Promise.race([t.close(), new Promise((r) => setTimeout(r, 10000))]);
    if (engine === 'webkit' && sheets !== 'none') await webkitSheets(t).catch(() => {});
  }
} finally {
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 15000))]);
}

// WebKit has no screencast here: cut each flagged step's window out of the context video.
async function webkitSheets(t) {
  const dir = path.join(out, '_video', t.name);
  if (!fs.existsSync(dir)) return;
  const video = fs.readdirSync(dir).find((f) => f.endsWith('.webm'));
  if (!video) return;
  const ffmpeg = findFfmpeg();
  for (const step of t.steps) {
    if (!(sheets === 'all' || (!step.ok && sheets === 'flagged')) || !step.videoWindow) continue;
    const [a, b] = step.videoWindow;
    const tmp = path.join(dir, 'frames-' + t.steps.indexOf(step));
    fs.mkdirSync(tmp, { recursive: true });
    try {
      execSync(`"${ffmpeg}" -loglevel error -ss ${(a / 1000).toFixed(2)} -to ${(b / 1000).toFixed(2)} -i "${path.join(dir, video)}" -vf fps=30 "${path.join(tmp, '%04d.png')}"`);
      const frames = fs.readdirSync(tmp).sort().map((f, i) => ({ buffer: fs.readFileSync(path.join(tmp, f)), t: (i * 1000) / 30 }));
      for (const f of frames) f.stats = await frameStats(f.buffer);
      const verdict = judgeFrames(frames, null);
      const slug = `${t.name}--${step.step}`.replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
      await contactSheet(frames, path.join(out, slug + '.jpg'), new Set(verdict.issues.map((i) => i.frame).filter((n) => n !== undefined)));
      step.sheet = slug + '.jpg';
      if (verdict.issues.length) step.problems.push('video: ' + verdict.issues.map((i) => i.kind + (i.at !== undefined ? '@' + Math.round(i.at) : '')).join(', '));
    } catch (e) { step.problems.push('video cut failed: ' + e.message.split('\n')[0]); }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
function findFfmpeg() {
  const pw = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  const tools = 'C:/Work/Portfolio/captures-2026-10/_tools/node_modules/ffmpeg-static/ffmpeg.exe';
  if (fs.existsSync(tools)) return tools;
  for (const d of fs.existsSync(pw) ? fs.readdirSync(pw) : []) {
    const f = path.join(pw, d, 'ffmpeg-win64.exe');
    if (d.startsWith('ffmpeg') && fs.existsSync(f)) return f;
  }
  return 'ffmpeg';
}

for (const r of results) if (!r.ok) failures.push(r);
const report = { base, engine, size: sizeName, throttle, ms: Date.now() - started, steps: results.length, failed: failures.length, results };
fs.writeFileSync(path.join(out, 'travel.json'), JSON.stringify(report, null, 1));
console.log(`\n${engine} ${sizeName}${throttle > 1 ? ' x' + throttle : ''}: ${results.length - failures.length}/${results.length} steps clean in ${Math.round(report.ms / 1000)} s. Report: ${path.join(out, 'travel.json')}`);
// Exit even if a hung browser left handles open.
process.exit(failures.length ? 1 : 0);
