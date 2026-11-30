import { Compare, type ComparePair } from '@/components/home/Compare';
import { Close, Offer } from '@/components/home/HomeEnd';
import s from '@/components/home/Home.module.css';
import { Horizon, type SceneTile } from '@/components/home/Horizon';
import { Statement } from '@/components/home/Statement';
import { WorkMosaic, type MosaicItem } from '@/components/home/WorkMosaic';
import { pickLoop, pickStill, requireCase } from '@/components/sales/pick';
import { CASES } from '@/content/cases';
import { SITE } from '@/content/site';
import { PORTRAIT } from '@/content/portrait';
import { still, type Still } from '@/lib/media';
import { pageMeta } from '@/lib/meta';
import { toneOf } from '@/lib/palette';

export const metadata = pageMeta({
  title: `${SITE.name} · ${SITE.descriptor}`,
  absoluteTitle: true,
  description: SITE.description,
  path: '/',
});

// Selected work: six projects in three rows, a wide tile (the site in a browser, its phone over the
// corner) beside a narrow one (the site on a phone). Dark and light grounds alternate across the rows.
// A ground too close to the page's own black is lifted so the tile still has an edge.
const SELECTED: Array<{ slug: string; name: string; shape: 'wide' | 'narrow'; loop: string; phone?: string; ground?: string }> = [
  { slug: 'tax-relief-counsel', name: 'Tax Relief Counsel', shape: 'wide', loop: 'home-scroll--desktop', phone: 'home-hero--phone' },
  { slug: 'endorphins', name: 'Endorphins', shape: 'narrow', loop: 'home-scroll--phone' },
  { slug: 'techniques-combat', name: 'Techniques Combat', shape: 'narrow', loop: 'hero-film--phone' },
  { slug: 'kinetikare', name: 'KinetiKare', shape: 'wide', loop: 'hero-drift--desktop', phone: 'home-hero--phone' },
  { slug: 'physiomax', name: 'PhysioMax', shape: 'wide', loop: 'treat-chart--desktop', phone: 'home-hero--phone' },
  { slug: 'travel-journal', name: 'A travel journal', shape: 'narrow', loop: 'travels-scroll--phone' },
];

// Before and after: the first pair of each redesign, in this order.
const COMPARED = ['endorphins', 'tax-relief-counsel', 'techniques-combat', 'physiomax'];

export default function Home() {
  // The scene: every screen of the work, desktop and phone, on its client's colour. Each client's
  // screens are spaced out with its phone screens, then the clients are dealt in turn, so neighbours
  // in a row always come from different clients.
  const pools = CASES.map((c, ci) => {
    const tile = (st: Still): SceneTile => ({
      base: st.src.replace('/work-media/', '/work-media/wall/'), device: st.device, ratio: st.w / st.h, ground: c.palette.ground,
    });
    const screens = [c.plate.desktop, c.plate.phone, ...c.stills].filter((st, i, all) => all.findIndex((o) => o.src === st.src) === i);
    const wide = screens.filter((st) => st.device === 'desktop' && st.w / st.h >= 1.35 && st.w / st.h <= 2).map(tile);
    const tall = screens.filter((st) => st.device === 'phone').map(tile);
    const pool: SceneTile[] = [];
    for (let k = 0; wide.length || tall.length; k++) pool.push(((tall.length && (k + ci) % 3 === 2) || !wide.length ? tall : wide).shift()!);
    return pool;
  });
  const scene: SceneTile[] = [];
  for (let i = 0; pools.some((p) => p[i]); i++) pools.forEach((p) => p[i] && scene.push(p[i]));

  const selected: MosaicItem[] = SELECTED.map((item) => {
    const c = requireCase(item.slug);
    const ground = item.ground ?? c.palette.ground;
    return {
      slug: c.slug,
      name: item.name,
      kind: c.kindLabel,
      href: `/work/${c.slug}`,
      domain: c.domain,
      ground,
      ink: c.palette.ink,
      muted: c.palette.muted,
      tone: toneOf({ ...c.palette, ground }),
      shape: item.shape,
      loop: pickLoop(c, item.loop),
      phone: item.phone ? pickStill(c, item.phone) : undefined,
    };
  });

  const compared: ComparePair[] = COMPARED.map((slug) => {
    const c = requireCase(slug);
    const pair = c.pairs[0];
    if (!pair) throw new Error(`${slug} has no before-and-after pair`);
    return { id: c.slug, name: c.short, label: pair.label, before: pair.before, after: pair.after };
  });

  return (
    <>
      <div className={s.opening}>
        <Horizon tiles={scene} name={SITE.name} line={SITE.heroLine} bookingHref={SITE.bookingHref} />
        <WorkMosaic items={selected} />
      </div>
      <Statement
        pieces={[
          'I build and run websites ',
          { still: still('tax-relief-counsel/chip-headline', ''), label: 'The Tax Relief Counsel headline' },
          ', Google profiles ',
          { still: still('endorphins/chip-map', ''), label: 'Endorphins on Google Maps' },
          ', booking or intake ',
          { still: still('endorphins/chip-book', ''), label: 'The Endorphins Book Appointment button' },
          ', ads and tracking for businesses and personal projects.',
        ]}
        body="I’m Kareem Hassanein. I’ve worked in healthcare for 13 years, across different roles."
        link={{ href: '/about', label: 'More about me' }}
        portrait={PORTRAIT}
      />
      <Compare pairs={compared} title="Before and after" />
      <Offer />
      <Close />
    </>
  );
}
