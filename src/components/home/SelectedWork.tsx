import Link from 'next/link';
import { ProjectPicture } from '@/components/media/ProjectPicture';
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
  {
    slug: 'techniques-combat', photo: 'techniques',
    story: 'I helped the owner update his Shopify store. Shoppers can pick out a pair of gloves in the film and go straight to the product page.',
  },
  {
    slug: 'folio', photo: 'folio',
    story: 'A job can fit your resumé and still be one you’d never take. I built a private app that learns from the jobs you pursue and the ones you pass over.',
  },
  {
    slug: 'tax-relief-counsel', photo: 'counsel',
    story: 'I rebuilt the Washington firm’s site around what a prospective client might have in hand, down to the number on a letter from the IRS.',
  },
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

function Project({ slug, photo, story }: typeof projects[number]) {
  const c = requireCase(slug);
  const detail = projectScreens(c);
  const app = photo === 'folio';
  const counsel = photo === 'counsel';
  const guide = counsel ? pickStill(c, 'audits-top--phone') : null;
  // The hero already shows the shop's product reels. This is the main film.
  const shop = photo === 'techniques';
  const recording = app ? reel('shortlist', c.plate.phone.alt, 'phone') : c.hero;
  const alternate = counsel
    ? { media: phone, loop: pickLoop(c, 'home-scroll--phone') }
    : undefined;

  const desktop = zoomItem(c.plate.desktop, c.intro);
  const mobile = zoomItem(c.plate.phone, c.intro);
  const covers = shop
    ? [posterItem(recording, screenNote(c, recording) ?? c.intro)]
    : app ? [mobile] : [desktop, mobile];
  const features = app ? [detail.phone, detail.desktop] : [detail.desktop, detail.phone];
  const screens = [
    ...covers,
    ...(guide ? [zoomItem(guide, c.kindLabel)] : []),
    ...features.map(screen => zoomItem(screen, screenNote(c, screen) ?? detail.title)),
    ...(app ? [zoomItem(pickStill(c, 'applications--phone'), pickLine(c.shipped, 'Application tracking')), desktop] : []),
    ...(shop ? [desktop, mobile] : []),
  ];
  const widths = [768, 1536];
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
            <ProjectPicture preview={`/identity/${photo}-preview.webp`}>
              {/* The local, pre-sized WebP sources also serve the no-script picture. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={s.photo} alt="" width={1536} height={1024}
                src={asset(1536)}
                srcSet={widths.map(w => `${asset(w)} ${w}w`).join(', ')}
                sizes="(max-width: 719px) 100vw, (max-width: 1695px) 50vw, 790px"
                loading="lazy" decoding="async" />
            </ProjectPicture>
          )}
          <div className={s.screen} data-browser-frame>
            <LoopVideo loop={recording} alternate={alternate} preview={guide ? undefined : `/identity/${photo}-screen-preview.webp`} />
          </div>
        </div>
      </Link>
      <div className={s.caption}>
        <div className={s.label}>
          <h3>{c.name}</h3>
          <p>{story}</p>
        </div>
        <div className={s.actions}>
          <GalleryViewer items={screens}>
            <Inspect item={covers[0]} compact={counsel ? false : undefined} />
            {counsel && <Inspect item={covers[1]} compact />}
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
