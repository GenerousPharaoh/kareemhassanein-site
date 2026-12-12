import Link from 'next/link';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { pickLoop, pickStill, requireCase } from '@/components/sales/pick';
import s from './Statement.module.css';

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export function Statement() {
  const folio = requireCase('folio');
  const practice = requireCase('kinetikare');
  const journal = requireCase('travel-journal');

  return (
    <section className={`paper ${s.statement}`} aria-labelledby="who-h" data-theme="light">
      <div className={`container ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="who-h" className={s.text}>
            I build and run websites, Google profiles, booking or intake, ads and tracking for businesses and personal projects.
          </h2>
          <div className={s.caption}>
            <p>I’m Kareem Hassanein. I’ve worked in healthcare for 13 years, across different roles.</p>
            <div className={s.links}>
              <Link href="/services">Services<Arrow /></Link>
              <Link href="/about">More about me<Arrow /></Link>
            </div>
          </div>
        </div>
        <div className={s.details}>
          <Link href="/work/folio#case-screens" className={s.pay} aria-label={folio.name}>
            <LoopVideo loop={pickLoop(folio, 'pay--phone')} />
            <Arrow />
          </Link>
          <Link href="/work/kinetikare" className={s.plates} aria-label={practice.name}>
            <LoopVideo loop={practice.hero} />
            <Arrow />
          </Link>
          <Link href="/work/travel-journal#case-screens" className={s.stamps} aria-label={journal.name}>
            <Picture media={pickStill(journal, 'stamps--desktop')} sizes="(min-width: 1700px) 640px, (min-width: 960px) 40vw, 80vw" />
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
