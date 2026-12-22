// Run after refreshing homepage stills or device reels. These small copies
// keep the right shot visible while a larger responsive source is in flight.
import { readdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import compact from '../src/content/hero-sizes.json' with { type: 'json' };

const reel = slug => 'public/objects/hero/reels/' + slug + '.webp';
const capture = name => 'public/work-media/' + name;
const photo = name => 'public/identity/journal/' + name;
function smallest(path) {
  const slash = path.lastIndexOf('/') + 1;
  const dir = path.slice(0, slash);
  const stem = path.slice(slash) + '-';
  const names = readdirSync(dir).filter(name => name.startsWith(stem) && /^\d+\.webp$/.test(name.slice(stem.length)));
  const width = name => parseInt(name.slice(stem.length), 10);
  if (!names.length) throw Error('No image for ' + path);
  return dir + names.sort((a, b) => width(a) - width(b))[0];
}
async function preview(path, width, quality = 48) {
  const data = await sharp(path).resize(width).webp({ quality }).toBuffer();
  return 'data:image/webp;base64,' + data.toString('base64');
}
function save(name, images) {
  const data = JSON.stringify(images, null, 2) + '\n';
  writeFileSync('src/content/' + name + '.json', data);
  console.log(name, data.length, 'bytes including base64');
}

const hero = {};
for (const [slug, still] of [
  ['kinetikare'], ['techniques-combat', 'home-hero'], ['tax-relief-counsel', 'audits-top'],
  ['folio'], ['endorphins', 'lp-physio'], ['travel-journal'],
]) {
  const phone = still ? smallest(capture(slug + '/' + still + '--phone')) : reel(slug + '-phone');
  if (still) {
    const original = capture(slug + '/' + still + '--phone-1170.webp');
    for (const w of compact.phone) {
      await sharp(original).resize(w).sharpen({ sigma: .6, m1: .8, m2: 1.2 })
        .webp({ quality: 94, smartSubsample: true })
        .toFile(reel(slug + '-phone-' + w));
    }
  }
  hero[slug] = { tablet: await preview(reel(slug), 224, 72), phone: await preview(phone, 72, 72) };
}
save('hero-previews', hero);

// The second set is split out of the opening bundle. Key each preview by
// the same unversioned image path as the corresponding responsive picture.
const screens = {};
for (const key of [
  ...['home-hero', 'guides', 'decoder', 'consult'].map(id => capture('tax-relief-counsel/' + id + '--desktop')),
  ...['postcard', 'peru', 'portugal', 'club'].map(id => photo(id + '--desktop')),
  capture('travel-journal/home-hero--desktop'), photo('terrace'),
  capture('folio/comparison--desktop'), capture('folio/role--phone'),
  capture('kinetikare/atlas--desktop'), capture('kinetikare/condition--phone'),
  capture('physiomax/treat--desktop'), capture('physiomax/home-hero--phone'),
]) {
  const portrait = key === photo('terrace');
  screens[key.slice('public'.length)] = await preview(portrait ? key + '.webp' : smallest(key),
    portrait || key.endsWith('--phone') ? 72 : 200);
}
save('screen-previews', screens);

// Services shows a still before each recording starts, including a
// different first frame for the portrait clinic tour.
const services = {};
for (const [slug, name] of [
  ['kinetikare', 'hero-drift'], ['endorphins', 'lp-scene'],
  ['folio', 'evidence'], ['physiomax', 'treat-chart'],
]) {
  services[slug] = await preview(capture(slug + '/' + name + '--desktop-poster.webp'), 144);
}
services.phone = await preview(capture('kinetikare/hero-drift--phone-poster.webp'), 64);
save('service-previews', services);

// Case headers arrive in the route payload before the full stills and films.
// Use the corresponding first frames (CaseSurface and coverPhone), never
// a different gallery shot. Only the requested case's pair reaches the page.
const covers = {};
for (const [slug, desktop, phone] of [
  ['tax-relief-counsel', 'public/identity/reels/firm.webp'],
  ['endorphins', 'hero-index', 'book'],
  ['physiomax', smallest(capture('physiomax/home-hero--desktop'))],
  ['kinetikare', 'hero-drift'],
  ['folio', 'today'],
  ['travel-journal', 'opening', 'public/objects/travel-stamps-390.webp'],
  ['techniques-combat', 'hero-film', 'product'],
  ['wedding', 'opening', 'hero'],
]) {
  const large = desktop.endsWith('.webp') ? desktop : capture(slug + '/' + desktop + '--desktop-poster.webp');
  const small = phone?.endsWith('.webp') ? phone : smallest(capture(slug + '/' + (phone ?? 'home-hero') + '--phone'));
  covers[slug] = { desktop: await preview(large, 192), phone: await preview(small, 72) };
}
save('case-previews', covers);
