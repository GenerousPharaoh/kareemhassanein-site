// The navigation trips of travel.mjs in the installed Firefox, headless and separate from any
// Firefox already open (own profile, --no-remote), driven over WebDriver BiDi from plain Node.
// Firefox screenshots are too slow to film a transition, so this judges where each step lands:
// address, scroll position, leftovers on <html>, scroll locks, header colours and errors.
//
//   node scripts/audit/travel-firefox.mjs --base=http://127.0.0.1:4612 [--size=laptop|phone]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const base = arg('base', 'http://127.0.0.1:4612');
const sizeName = arg('size', 'laptop');
const size = sizeName === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 680 };
const firefox = arg('firefox', 'C:/Program Files/Mozilla Firefox/firefox.exe');
const port = Number(arg('port', '9444'));
const only = arg('only') ? new RegExp(arg('only')) : null;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-ff-'));
const proc = spawn(firefox, ['--headless', '--no-remote', '--profile', profile, '--remote-debugging-port', String(port), `--window-size=${size.width},${size.height}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('Firefox did not start')), 30000);
  proc.stderr.on('data', (d) => { if (String(d).includes('WebDriver BiDi listening')) { clearTimeout(timer); resolve(); } });
});

const ws = new WebSocket(`ws://127.0.0.1:${port}/session`);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const waiting = new Map();
const errors = [];
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); }
  if (msg.method === 'log.entryAdded' && msg.params.level === 'error') errors.push(msg.params.text.slice(0, 160));
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id;
  waiting.set(n, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.message || msg.error}`)) : resolve(msg.result)));
  ws.send(JSON.stringify({ id: n, method, params }));
});
await send('session.new', { capabilities: {} });
await send('session.subscribe', { events: ['log.entryAdded'] });
const { contexts } = await send('browsingContext.getTree', {});
const context = contexts[0].context;
await send('browsingContext.setViewport', { context, viewport: size });
const run = async (fn, ...args) => {
  const r = await send('script.evaluate', { expression: `(async () => JSON.stringify(await (${fn})(${args.map((a) => JSON.stringify(a)).join(',')})))()`, target: { context }, awaitPromise: true });
  if (r.type === 'exception') throw new Error(r.exceptionDetails?.text || 'script error');
  return r.result.value === undefined ? undefined : JSON.parse(r.result.value);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (route) => {
  await send('browsingContext.navigate', { context, url: base + route, wait: 'complete' });
  await sleep(1200);
};
const settle = async (want) => {
  for (let i = 0; i < 60; i++) {
    const ok = await run((want) => {
      const here = location.pathname + location.search;
      return (want === null || here === want.split('#')[0] || location.pathname === want.split('#')[0]) && !document.documentElement.hasAttribute('data-route-changing') && !document.querySelector('[data-object-carry],[data-object-return]');
    }, want);
    if (ok) break;
    await sleep(100);
  }
  await sleep(900);
};
const state = () => run(() => {
  const html = document.documentElement;
  const header = document.querySelector('body > header');
  const y = header ? header.getBoundingClientRect().height / 2 : 30;
  const hit = document.elementsFromPoint(innerWidth / 2, y).find((el) => !el.closest('body > header'));
  const host = hit && hit.closest('[data-theme], .paper, .night');
  const ground = host ? (host.getAttribute('data-theme') || (host.classList.contains('paper') ? 'light' : 'dark')) : 'dark';
  return {
    path: location.pathname + location.search + location.hash, y: Math.round(scrollY),
    attrs: ['data-route-changing', 'data-case-transition', 'data-route-from-menu'].filter((a) => html.hasAttribute(a)),
    locked: html.style.overflow === 'hidden', inert: !!document.querySelector('main[inert]'),
    header: header?.dataset.theme, ground: ground === 'light' ? 'light' : 'dark',
    restoration: history.scrollRestoration,
  };
});
const click = (selector) => run((selector) => {
  const el = [...document.querySelectorAll(selector)].find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.top < 70 || r.bottom > innerHeight) el.scrollIntoView({ block: 'center', behavior: 'instant' });
  return new Promise((done) => setTimeout(() => {
    const q = el.getBoundingClientRect();
    done({ x: Math.round(q.left + q.width / 2), y: Math.round(q.top + Math.min(q.height / 2, 40)), y0: Math.round(scrollY) });
  }, 300));
}, selector);
const press = async (point) => {
  await send('input.performActions', { context, actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
    { type: 'pointerMove', x: point.x, y: point.y, duration: 50 }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 },
  ] }] });
};

const results = [];
const check = (label, s, expect) => {
  const problems = [];
  if (expect.path && s.path.split('#')[0] !== expect.path.split('#')[0]) problems.push(`address ${s.path}, wanted ${expect.path}`);
  if (expect.y !== undefined && Math.abs(s.y - expect.y) > 8) problems.push(`scroll ${s.y}, wanted ${expect.y}`);
  if (s.attrs.length) problems.push('html still has ' + s.attrs.join(', '));
  if (s.locked) problems.push('scroll locked');
  if (s.inert) problems.push('main inert');
  if (s.header !== s.ground) problems.push(`header ${s.header} over ${s.ground}`);
  results.push({ label, ok: !problems.length, problems, s });
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${label} (${s.path} y${s.y} ${s.restoration})${problems.length ? '\n       - ' + problems.join('\n       - ') : ''}`);
};

async function trip(name, start, selector, { deep = false } = {}) {
  if (only && !only.test(name)) return;
  await go(start);
  if (deep) { await run(() => window.scrollTo({ top: Math.round((document.documentElement.scrollHeight - innerHeight) * 0.5), behavior: 'instant' })); await sleep(500); }
  const point = await click(selector);
  if (!point) { results.push({ label: name, ok: false, problems: ['not found ' + selector] }); console.log('FAIL ' + name + ' not found'); return; }
  const fromY = (await state()).y;
  const href = await run((selector) => { const a = [...document.querySelectorAll(selector)].find((e) => e.getBoundingClientRect().width); if (!a) return null; const u = new URL(a.href); return u.pathname + u.search + u.hash; }, selector);
  await press(point);
  await settle(href);
  const there = await state();
  check(`${name} / forward`, there, { path: href, y: href.includes('#') ? undefined : 0 });
  await run(() => history.back());
  await settle(start);
  check(`${name} / back`, await state(), { path: start, y: fromY });
  await run(() => history.forward());
  await settle(href);
  check(`${name} / forward again`, await state(), { path: href, y: there.y });
}

try {
  const wide = size.width >= 960;
  if (wide) await trip('header-work', '/about', 'body > header nav a[href="/work"]');
  await trip('work-card', '/work', 'main li[data-sectors]:nth-child(3) [data-case-card] h3 a');
  await trip('footer-notes', '/about', 'footer a[href="/notes"]');
  await trip('next-case', '/work/endorphins', '[data-case-next] a');
  await trip('related-service', '/work/endorphins', 'nav[aria-label="Related services and reading"] a[href^="/services#"]');
  await trip('in-text', '/services', 'main a[href^="/work?filter="]', { deep: false });
  await trip('contents-hash', '/work/endorphins', 'nav[aria-label="Case contents"] a[href="#case-shipped"]');
  await trip('logo-home', '/pricing', 'body > header [data-home-link]', { deep: true });
  // Back twice quickly
  if (!only || only.test('back-twice')) {
  await go('/pricing');
  await press(await click('footer a[href="/services"]'));
  await settle('/services');
  await press(await click('footer a[href="/about"]'));
  await settle('/about');
  await run(() => { history.back(); setTimeout(() => history.back(), 80); });
  await settle('/pricing');
  const twice = await state();
  check('back-twice', twice, { path: '/pricing' });
  }
} finally {
  if (errors.length) { console.log('console errors:\n  ' + [...new Set(errors)].slice(0, 6).join('\n  ')); }
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nfirefox ${sizeName}: ${results.length - failed}/${results.length} steps clean${errors.length ? `, ${errors.length} console errors` : ''}`);
  await send('browser.close').catch(() => {});
  proc.kill();
  setTimeout(() => fs.rmSync(profile, { recursive: true, force: true }), 1500);
  process.exitCode = failed || errors.length ? 1 : 0;
}
