import Link from 'next/link';
import { Picture } from '@/components/media/Picture';
import { LoopVideo } from '@/components/media/LoopVideo';
import { pickLine, pickLoop, pickStill, requireCase } from '@/components/sales/pick';
import { GalleryViewer, type ZoomItem } from '@/components/work/GalleryViewer';
import { projectScreens, screenNote, zoomItem } from '@/components/work/projectScreens';
import reels from '@/content/home-reels.json';
import type { Loop } from '@/lib/media';
import s from './SelectedWork.module.css';

const phone = '(max-width: 600px)';
const projects = [
  { slug: 'kinetikare', photo: 'kinetikare' },
  { slug: 'techniques-combat', photo: 'techniques' },
  { slug: 'folio', photo: 'folio' },
  { slug: 'tax-relief-counsel', photo: 'counsel' },
];

function Arrow() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function posterItem(loop: Loop, caption: string): ZoomItem {
  const src = `${loop.poster}?v=${loop.v}`;
  return {
    key: loop.src, src, thumbnail: src, width: loop.w, height: loop.h,
    alt: loop.label, caption,
  };
}

function Inspect({ item, compact }: { item: ZoomItem; compact?: boolean }) {
  return (
    <a className={s.inspect} href={item.src} data-screen-zoom data-zoom={item.key} data-compact={compact}
      target="_blank" rel="noopener" aria-haspopup="dialog" aria-label={item.alt} title={item.alt}>
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5M7.5 10.5h6m-3-3v6" />
      </svg>
    </a>
  );
}

function reel(name: keyof typeof reels, label: string, device: Loop['device']): Loop {
  const path = `/identity/reels/${name}`;
  return { ...reels[name], src: path + '.mp4', poster: path + '.webp', label, device };
}

function Project({ slug, photo }: typeof projects[number]) {
  const c = requireCase(slug);
  const detail = projectScreens(c);
  const lead = photo === 'kinetikare';
  const app = photo === 'folio';
  const counsel = photo === 'counsel';
  const guide = counsel ? pickStill(c, 'audits-top--phone') : null;
  const strip = photo === 'techniques' ? pickLoop(c, 'film-strip--desktop') : undefined;
  const recording = counsel ? c.hero : strip
    ? reel('shop', strip.label, 'desktop')
    : app ? reel('shortlist', c.plate.phone.alt, 'phone') : reel('atlas', c.hero.label, 'desktop');
  const alternate = counsel
    ? { media: phone, loop: pickLoop(c, 'home-scroll--phone') }
    : lead
    ? { media: phone, loop: reel('atlas-phone', pickLoop(c, 'hero-drift--phone').label, 'phone') }
    : undefined;

  const desktop = zoomItem(c.plate.desktop, c.intro);
  const mobile = zoomItem(c.plate.phone, c.intro);
  const covers = strip
    ? [posterItem(recording, screenNote(c, strip) ?? c.intro)]
    : app ? [mobile] : [desktop, mobile];
  const features = app ? [detail.phone, detail.desktop] : [detail.desktop, detail.phone];
  const screens = [
    ...covers,
    ...(guide ? [zoomItem(guide, c.kindLabel)] : []),
    ...features.map(screen => zoomItem(screen, screenNote(c, screen) ?? detail.title)),
    ...(app ? [zoomItem(pickStill(c, 'applications--phone'), pickLine(c.shipped, 'Application tracking')), desktop] : []),
    ...(strip ? [desktop, mobile] : []),
  ];
  const widths = lead ? [960, 1440, 2022] : [768, 1536];
  const asset = (width: number) => `/identity/${photo}-${width}.webp`;
  // Prefetching case routes would load their desktop posters on phones.
  const href = `/work/${slug}`;

  return (
    <article className={s.project} data-project={photo} data-case-card>
      <Link href={href} prefetch={false} className={s.art} aria-label={c.name} data-case-preview={slug}>
        <div className={s.scene}>
          {guide ? (
            <div className={s.guide}><Picture media={guide} sizes="(max-width: 600px) 0px, min(16vw, 254px)" /></div>
          ) : (
            <picture>
              {lead && (
                <source media={phone} width="1254" height="1254" sizes="calc(100vw - 40px)"
                  srcSet={[640, 1000, 1254].map(w => `/identity/kinetikare-portrait-${w}.webp ${w}w`).join(', ')} />
              )}
              <img className={s.photo} alt="" width={lead ? 2022 : 1536} height={lead ? 778 : 1024}
                src={asset(widths[widths.length - 1])}
                srcSet={widths.map(w => `${asset(w)} ${w}w`).join(', ')}
                sizes={lead ? '(max-width: 719px) 149vw, (max-width: 1070px) 117vw, (max-width: 1695px) 100vw, 1600px'
                  : '(max-width: 719px) 100vw, (max-width: 1695px) 50vw, 790px'}
                loading="lazy" decoding="async" />
            </picture>
          )}
          <div className={s.screen} data-browser-frame>
            <LoopVideo loop={recording} alternate={alternate} />
          </div>
        </div>
      </Link>
      <div className={s.caption}>
        <div className={s.label}>
          <h3>{c.name}</h3>
          <p>{lead ? c.intro : c.kindLabel}</p>
        </div>
        <div className={s.actions}>
          <GalleryViewer items={screens}>
            <Inspect item={covers[0]} compact={lead || counsel ? false : undefined} />
            {(lead || counsel) && <Inspect item={covers[1]} compact />}
          </GalleryViewer>
          <Link href={href} prefetch={false} className={s.read} aria-label={`Read the case: ${c.name}`}>
            <span>Read the case</span><Arrow />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function SelectedWork() {
  return (
    <section id="selected-work" aria-labelledby="work-h" className={s.work}>
      <div className={s.workHead}>
        <h2 id="work-h" tabIndex={-1}>Selected work</h2>
        <Link className={s.all} href="/work">All case studies<Arrow /></Link>
      </div>
      <div className={s.grid}>
        {projects.map(project => <Project key={project.slug} {...project} />)}
      </div>
    </section>
  );
}
