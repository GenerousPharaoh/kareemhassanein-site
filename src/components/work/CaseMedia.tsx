import type { CSSProperties, ReactNode } from 'react';
import type { CaseStudy } from '@/content/cases';
import { BrowserFrame, PhoneFrame, ScreenFrame } from '@/components/media/Frames';
import { DevicePicker } from '@/components/media/DevicePicker';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import type { Loop, Still } from '@/lib/media';
import { isStrip, isWindow, phoneRowSizes, ratio, rowSizes, shotRows, type Shot } from './layout';
import { toneOf } from './palette';
import styles from './CaseMedia.module.css';
import { GalleryViewer } from './GalleryViewer';
import { PhoneGallery } from './PhoneGallery';
import { type projectScreens, screenNote, zoomItem } from './projectScreens';

const shape = (r: number) => ({ ['--r' as string]: r }) as CSSProperties;

function ZoomCapture({ media, children }: { media: Still; children: ReactNode }) {
  return <a href={zoomItem(media).src} target="_blank" rel="noopener" className={styles.zoom} data-zoom={media.src} aria-label={`Enlarge image: ${media.alt}`}>
    {children}<span className={styles.zoomMark} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></span>
  </a>;
}

// Accessible descriptions stay on the media. Visible captions add project context only.

/** The case's best moment, large, near the top of the story. */
export function HeroLoop({ c }: { c: CaseStudy }) {
  const loop = c.hero;
  const caption = screenNote(c, loop);
  return (
    <div className={`container ${styles.heroWrap}`}>
      <figure className={styles.hero} style={shape(ratio(loop))}>
        {isWindow(loop) ? (
          <BrowserFrame domain={c.domain} className={styles.frame}>
            <LoopVideo loop={loop} />
          </BrowserFrame>
        ) : (
          <ScreenFrame className={styles.frame}>
            <LoopVideo loop={loop} />
          </ScreenFrame>
        )}
        {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
      </figure>
    </div>
  );
}

function ShotFigure({ shot, share, solo, caption }: { shot: Shot; share: number; solo: boolean; caption?: string }) {
  // A capture alone in its row is held to 820px tall, so a narrow one never fills the row
  const cap = solo ? Math.round(820 * ratio(shot.media)) : undefined;
  return (
    <figure className={styles.shot} style={shape(ratio(shot.media))}>
      <ScreenFrame className={styles.frame}>
        {shot.kind === 'loop' ? <LoopVideo loop={shot.media} /> : <ZoomCapture media={shot.media}><Picture media={shot.media} sizes={rowSizes(share, cap)} /></ZoomCapture>}
      </ScreenFrame>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
}

function PhoneFigure({ media, sizes, caption }: { media: Loop | Still; sizes: string; caption?: string }) {
  const isLoop = 'poster' in media;
  return (
    <li className={styles.phoneItem}>
      <figure className={styles.phoneFigure}>
        {isLoop ? (
          <PhoneFrame className={styles.phoneFrame}><LoopVideo loop={media} /></PhoneFrame>
        ) : (
          <ZoomCapture media={media}>
            <PhoneFrame className={styles.phoneFrame}><Picture media={media} sizes={sizes} /></PhoneFrame>
          </ZoomCapture>
        )}
        {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
      </figure>
    </li>
  );
}

/** Two sizes of the same feature. Narrow screens can switch between them without leaving the page. */
function Feature({ c, title, feature }: { c: CaseStudy; title: string; feature: ReturnType<typeof projectScreens> }) {
  const { desktop, phone } = feature;
  const note = screenNote(c, desktop) ?? screenNote(c, phone);
  return (
    <div className={styles.feature} style={shape(ratio(desktop))} data-device-preview>
      <div className={styles.focusCopy}>
        <h2 id="screens-heading" className={styles.title}>{title}</h2>
        <h3>{feature.title}</h3>
        {note && <p>{note}</p>}
        <DevicePicker name="case-device" />
      </div>
      <div className={styles.focusScreens} data-device-stage>
        <ScreenFrame className={styles.focusDesktop}>
          <ZoomCapture media={desktop}><Picture media={desktop} sizes="(min-width: 1100px) min(55vw, 880px), (min-width: 700px) 72vw, calc(100vw - 40px)" /></ZoomCapture>
        </ScreenFrame>
        <div className={styles.focusPhone}>
          <ZoomCapture media={phone}>
            <PhoneFrame className={styles.phoneFrame}>
              <Picture media={phone} sizes="(max-width: 699px) 260px, min(21vw, 268px)" />
            </PhoneFrame>
          </ZoomCapture>
        </div>
      </div>
    </div>
  );
}

export function Gallery({ c, title, feature, excludeLoop }: { c: CaseStudy; title: string; feature: ReturnType<typeof projectScreens>; excludeLoop?: Loop }) {
  // Nor does the gallery repeat, as a still, what the recording beside the scope already shows in use.
  const shown = excludeLoop?.src.split('/').pop()!.split('--')[0];
  const repeatsScope = (s: Still) => {
    const name = s.src.split('/').pop()!.split('--')[0];
    return s.device === 'desktop' && !!shown && (shown === name || shown.startsWith(name + '-'));
  };
  const rest = c.stills.filter((screen) => screen !== feature.desktop && screen !== feature.phone && !repeatsScope(screen));
  // A still of the same strip the hero loop already plays (Endorphins' discipline index) would repeat it.
  const repeatsHero = (s: Still) => isStrip(s) && isStrip(c.hero) && Math.abs(ratio(s) - ratio(c.hero)) < 0.1;
  const shots: Shot[] = [
    ...c.loops.filter((l) => l.device === 'desktop' && l !== excludeLoop).map((media) => ({ kind: 'loop' as const, media })),
    ...rest.filter((s) => s.device === 'desktop' && !repeatsHero(s)).map((media) => ({ kind: 'still' as const, media })),
  ];
  // KinetiKare’s longer phone tour already opens on the drifting plates.
  // The standalone opening still plays in the Services exhibit.
  const phones: Array<Loop | Still> = [
    ...c.loops.filter((l) => l.device === 'phone' && !l.src.endsWith('/hero-drift--phone.mp4')),
    ...rest.filter((s) => s.device === 'phone'),
  ];
  const rows = shotRows(shots);
  const captionFor = (media: Loop | Still) => screenNote(c, media);
  const items = [
    zoomItem(feature.desktop, captionFor(feature.desktop) ?? feature.title),
    zoomItem(feature.phone, captionFor(feature.phone) ?? feature.title),
    ...rows.flat().flatMap((shot) => shot.kind === 'still' ? [zoomItem(shot.media, captionFor(shot.media))] : []),
    ...phones.flatMap((media) => 'poster' in media ? [] : [zoomItem(media, captionFor(media))]),
  ];

  return (
    <GalleryViewer items={items}>
      <section className={styles.band} data-tone={toneOf(c.palette)} data-theme={toneOf(c.palette)} aria-labelledby="screens-heading" id="case-screens">
        <div className="container">
          <Feature c={c} title={title} feature={feature} />
          {rows.length ? (
            <div className={styles.rows}>
              {rows.map((row) => {
                const total = row.reduce((sum, s) => sum + ratio(s.media), 0);
                return (
                  <div key={row.map((s) => s.media.src).join()} className={styles.row} data-solo={row.length === 1 || undefined}>
                    {row.map((s) => (
                      <ShotFigure key={s.media.src} shot={s} share={ratio(s.media) / total} solo={row.length === 1} caption={captionFor(s.media)} />
                    ))}
                  </div>
                );
              })}
            </div>
          ) : null}
          {phones.length ? (
            <PhoneGallery>
              {phones.map((m) => (
                <PhoneFigure key={m.src} media={m} sizes={phoneRowSizes(phones.length)} caption={captionFor(m)} />
              ))}
            </PhoneGallery>
          ) : null}
        </div>
      </section>
    </GalleryViewer>
  );
}
