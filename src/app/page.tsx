import { Compare, type ComparePair } from '@/components/home/Compare';
import { Close, Offer } from '@/components/home/HomeEnd';
import s from '@/components/home/Home.module.css';
import { Horizon, type SceneTile } from '@/components/home/Horizon';
import { Statement } from '@/components/home/Statement';
import { WorkMosaic, type MosaicItem } from '@/components/home/WorkMosaic';
import { pickLoop, requireCase } from '@/components/sales/pick';
import { projectScreens, screenNote, zoomItem } from '@/components/work/projectScreens';
import { SITE } from '@/content/site';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta({
  title: `${SITE.name} · ${SITE.descriptor}`,
  absoluteTitle: true,
  description: SITE.description,
  path: '/',
});

// Keep the storefront film first and give every case a place in the project index.
const SELECTED = [
  'techniques-combat', 'folio', 'tax-relief-counsel', 'endorphins',
  'kinetikare', 'physiomax', 'travel-journal', 'wedding',
];

function featuredProject(slug: string): MosaicItem {
  const c = requireCase(slug);
  const detail = projectScreens(c);
  const phone = slug === 'endorphins' ? pickLoop(c, 'home-scroll--phone')
    : slug === 'travel-journal' ? pickLoop(c, 'travels-scroll--phone')
    : slug === 'techniques-combat' ? detail.phone : c.plate.phone;
  return {
    slug, name: c.name, short: c.short, intro: c.intro, kind: c.kindLabel,
    palette: c.palette, phone,
    desktop: slug === 'endorphins' ? c.plate.desktop : c.hero,
    detail: detail.title,
    screens: [detail.desktop, detail.phone, c.plate.desktop, c.plate.phone].map((screen, i) =>
      zoomItem(screen, screenNote(c, screen) ?? (i < 2 ? detail.title : c.intro))),
    thumbnail: c.plate.desktop.src.replace('/work-media/', '/work-media/wall/') + '-320.webp',
  };
}

// Compare each rebuilt home page at both sizes when a phone capture exists.
const COMPARED = ['endorphins', 'tax-relief-counsel', 'techniques-combat', 'physiomax'];

export default function Home() {
  // Deal one image from each project before returning to the same client.
  // Use the covers and one real task instead of uploading the entire gallery.
  const selected = SELECTED.map(featuredProject);
  const rows = SELECTED.map((slug, i) => {
    const c = requireCase(slug);
    const detail = projectScreens(c);
    const wide = [c.plate.desktop, detail.desktop].filter((st) => st.w / st.h >= 1.35);
    const tall = i % 2 ? c.plate.phone : detail.phone;
    return [wide[0], tall, wide[1]].map((st): SceneTile | null => st ? {
      base: st.src.replace('/work-media/', '/work-media/wall/'), device: st.device,
      ratio: st.w / st.h, ground: c.palette.ground,
    } : null);
  });
  const scene = [0, 1, 2].flatMap((n) => rows.map((row, i) => row[(i + n) % 3])).filter((t) => t !== null);

  const compared: ComparePair[] = COMPARED.map((slug) => {
    const c = requireCase(slug);
    const pair = c.pairs[0];
    if (!pair) throw new Error(`${slug} has no before-and-after pair`);
    return { id: c.slug, name: c.short, desktop: pair, phone: c.pairs.find((p) => p.after.device === 'phone') };
  });

  return (
    <>
      <div className={s.opening}>
        <Horizon tiles={scene} name={SITE.name} line={SITE.heroLine} bookingHref={SITE.bookingHref} />
        <WorkMosaic items={selected} />
      </div>
      <Statement />
      <Compare pairs={compared} title="Before and after" />
      <Offer />
      <Close />
    </>
  );
}
