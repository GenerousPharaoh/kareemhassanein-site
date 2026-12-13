import { Close, Offer } from '@/components/home/HomeEnd';
import { Masthead } from '@/components/home/Masthead';
import { SelectedWork } from '@/components/home/SelectedWork';
import { Statement } from '@/components/home/Statement';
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
      <Masthead />
      <div className="paper" data-theme="light">
        <div className="container">
          <SelectedWork />
        </div>
      </div>
      <Statement />
      <Offer />
      <Close />
    </>
  );
}
