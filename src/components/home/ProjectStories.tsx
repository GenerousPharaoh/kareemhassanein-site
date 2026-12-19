import Link from 'next/link';
import { Picture } from '@/components/media/Picture';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { GalleryViewer } from '@/components/work/GalleryViewer';
import { zoomItem } from '@/components/work/projectScreens';
import { pickStill, requireCase } from '@/components/sales/pick';
import { journal } from '@/content/exhibits';
import type { Still } from '@/lib/media';
import s from './ProjectStories.module.css';

type Scene = { tab: string; media: Still; copy: string };
type Story = {
  slug: 'tax-relief-counsel' | 'travel-journal';
  title: [string, string];
  kind: string;
  scenes: [Scene, Scene, Scene, Scene];
};

function StorySpread({ slug, title, kind, scenes }: Story) {
  const c = requireCase(slug);
  const id = 'story-' + slug;
  const screens = scenes.map(({ media, tab }) => zoomItem(media, c.short + ' · ' + tab));
  const details = [c.plate.phone, ...c.stills.filter(m => m.device === 'phone')].map(m => zoomItem(m));
  return (
    <article className={s.spread} data-exhibit={slug} aria-labelledby={id} data-case-card>
      <ChoiceGroup name={id} className={s.field}>
        <legend className="sr-only">Explore {c.name}</legend>
        <div className={s.layout}>
          <header className={s.heading}>
            <p>{kind}</p>
            <h3 id={id}>{title[0]} <em>{title[1]}</em></h3>
          </header>
          <div className={s.tabs}>
            {scenes.map(({ tab }, i) => (
              <label key={tab}>
                <input className="sr-only" type="radio" name={id} value={tab}
                  defaultChecked={i === 0} aria-controls={id + '-copy-' + i + ' ' + id + '-screen-' + i} />
                <span>{tab}</span>
              </label>
            ))}
          </div>
          <div className={s.display}>
            <GalleryViewer items={[...screens, ...details]}>
              {scenes.map(({ tab, media }, i) => (
                <a key={tab} id={id + '-screen-' + i} className={s.shot} data-zoom={media.src}
                  target="_blank" rel="noopener" aria-haspopup="dialog" href={screens[i].src}
                  aria-label={`Enlarge ${c.name} · ${tab}`}>
                  <Picture media={media} sizes="(max-width: 799px) 88vw, min(52vw, 880px)" />
                  <span className={s.inspect}>
                    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                      <circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5M7.5 10.5h6m-3-3v6" />
                    </svg>
                  </span>
                </a>
              ))}
            </GalleryViewer>
          </div>
          <div className={s.copy} aria-live="polite" aria-atomic="true">
            {scenes.map(({ tab, copy }, i) => <p key={tab} id={id + '-copy-' + i}>{copy}</p>)}
          </div>
          <Link href={`/work/${slug}`} prefetch={false} className={s.read} aria-label={`Read the case: ${c.name}`}>
            Read the case
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M3 12h17m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </ChoiceGroup>
    </article>
  );
}

export function ProjectStories() {
  const firm = requireCase('tax-relief-counsel');
  return (
    <>
      <StorySpread slug="tax-relief-counsel" kind="Tax law firm · Washington, D.C." title={['Tax Relief', 'Counsel']} scenes={[
        { tab: 'The firm', media: firm.plate.desktop,
          copy: 'People come to Ramy Shabana with an IRS letter or a question about an account overseas. I gave each a path from the firm’s homepage to a consultation.' },
        { tab: 'Library', media: pickStill(firm, 'guides--desktop'),
          copy: 'I organised the firm’s articles so readers can search by problem, form or notice number. I also made sure links people had saved still led to the right guides.' },
        { tab: 'Notices', media: pickStill(firm, 'decoder--desktop'),
          copy: 'A reader can choose the number printed on their IRS letter and see what the notice means, what the IRS is asking for and which deadline to check.' },
        { tab: 'Intake', media: pickStill(firm, 'consult--desktop'),
          copy: 'Most of the conversions Google Ads reported were button clicks. I built a form that screens cases and changed the tracking to count requests the firm receives.' },
      ]} />
      <StorySpread slug="travel-journal" kind="Travel journal · Private preview" title={['David', '& Daria']} scenes={[
        { tab: 'Journal', media: journal('postcard'),
          copy: 'David and Daria met through dance. When Daria’s journal became a shared venture, I reworked the name, the voice and the photographs to tell their story together.' },
        { tab: 'Peru', media: journal('peru'),
          copy: 'I chose the view over a desert oasis for the cover. It comes from the chapter on David’s home country, where Daria appears among the dunes, salt terraces and palms.' },
        { tab: 'Portugal', media: journal('portugal'),
          copy: 'Their selfie above the Atlantic became the stamp for Portugal. Inside, I paired wide views of the coast with quieter moments on the beach and in the palace gardens.' },
        { tab: 'The club', media: journal('club'),
          copy: 'A reader planning a trip can see what membership costs, compare rates for the same hotel stay and ask David and Daria about their own dates.' },
      ]} />
    </>
  );
}
