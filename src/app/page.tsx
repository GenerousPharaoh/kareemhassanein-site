import { FirstLook } from '@/components/home/HomeEnd';
import { CallInvitation } from '@/components/pages/CallInvitation';
import { Introduction } from '@/components/home/Introduction';
import { SelectedWork } from '@/components/home/SelectedWork';
import { Statement } from '@/components/home/Statement';
import { HomeMetrics } from '@/components/metrics/HomeMetrics';
import { SITE } from '@/content/site';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta({
  title: `${SITE.name} · ${SITE.descriptor}`,
  absoluteTitle: true,
  description: SITE.description,
  path: '/',
});

export default function Home() {
  return (
    <>
      <Introduction />
      <div className="paper" data-theme="light">
        <div className="container">
          <SelectedWork />
          <Statement />
          <HomeMetrics />
        </div>
      </div>
      <FirstLook />
      <CallInvitation
        id="close-h"
        title="What would you like to build or change?"
        text="A rough idea is enough for a first conversation."
        track="home-close-book"
      />
    </>
  );
}
