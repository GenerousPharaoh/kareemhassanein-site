import { Close, Offer } from '@/components/home/HomeEnd';
import { Introduction } from '@/components/home/Introduction';
import { SelectedWork } from '@/components/home/SelectedWork';
import { Statement } from '@/components/home/Statement';
import { Picture } from '@/components/media/Picture';
import { still } from '@/lib/media';
import { SITE } from '@/content/site';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta({
  title: `${SITE.name} · ${SITE.descriptor}`,
  absoluteTitle: true,
  description: SITE.description,
  path: '/',
});

// Resolve the capture manifest on the server. The interactive hero only
// receives the responsive pictures it displays, in the project's colours.
function backdrop(key: string) {
  return <Picture media={still(key, '')} sizes="(max-width: 760px) 81vw, min(48vw, 1050px)" eager />;
}

export default function Home() {
  return (
    <>
      <Introduction backdrops={{
        kinetikare: backdrop('kinetikare/home-hero--desktop'),
        'techniques-combat': backdrop('techniques-combat/collection--desktop'),
        endorphins: (
          <>
            {backdrop('endorphins/lp-physio--desktop')}
            {backdrop('endorphins/clinic--desktop')}
          </>
        ),
        folio: backdrop('folio/comparison--desktop'),
        'travel-journal': backdrop('travel-journal/stamps--desktop'),
      }} />
      <Statement />
      <div className="paper" data-theme="light">
        <div className="container">
          <SelectedWork />
        </div>
      </div>
      <Offer />
      <Close />
    </>
  );
}
