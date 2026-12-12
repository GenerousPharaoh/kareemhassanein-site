import { Close, Offer } from '@/components/home/HomeEnd';
import { Masthead } from '@/components/home/Masthead';
import { SelectedWork } from '@/components/home/SelectedWork';
import { Statement } from '@/components/home/Statement';
import { SITE } from '@/content/site';
import { pageMeta } from '@/lib/meta';
import s from '@/components/home/Home.module.css';

export const metadata = pageMeta({
  title: `${SITE.name} · ${SITE.descriptor}`,
  absoluteTitle: true,
  description: SITE.description,
  path: '/',
});

export default function Home() {
  return (
    <>
      <div className={`paper ${s.opening}`} data-theme="light">
        <div className="container">
          <Masthead />
          <SelectedWork />
        </div>
      </div>
      <Statement />
      <Offer />
      <Close />
    </>
  );
}
