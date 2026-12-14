import { Close, Offer } from '@/components/home/HomeEnd';
import { Introduction } from '@/components/home/Introduction';
import { SelectedWork } from '@/components/home/SelectedWork';
import { MarketingExample, Statement } from '@/components/home/Statement';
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
      <Statement />
      <div className="paper" data-theme="light">
        <div className="container">
          <SelectedWork />
          <MarketingExample />
        </div>
      </div>
      <Offer />
      <Close />
    </>
  );
}
