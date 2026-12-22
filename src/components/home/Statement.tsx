import Link from 'next/link';
import Image from 'next/image';
import { PreviewList } from '@/components/ui/ChoiceGroup';
import { Picture } from '@/components/media/Picture';
import { pickStill, requireCase } from '@/components/sales/pick';
import type { ServiceId } from '@/content/workFilters';
import s from './Statement.module.css';

const starts = [
  {
    id: 'websites', label: 'A website or online store', slug: 'travel-journal',
    desktop: 'home-hero', phone: 'travels-top',
    text: 'David and Daria wanted to introduce people to the travel club they’d joined. I started with their photo albums and designed a journal where readers could get to know them.',
  },
  {
    id: 'interactive-tools', label: 'An idea for an app', slug: 'folio',
    desktop: 'comparison', phone: 'role',
    text: 'Which jobs are worth applying for? I built a private app that compares postings with a resumé, flags gaps and learns which roles to leave out.',
  },
  {
    id: 'search-and-ads', label: 'Reaching more customers', slug: 'kinetikare',
    desktop: 'atlas', phone: 'condition',
    text: 'People were searching for phrases from their MRI reports. I used their questions to plan a library of illustrated guides for KinetiKare.',
  },
  {
    id: 'enquiries-and-booking', label: 'A problem I can’t pin down', slug: 'physiomax',
    desktop: 'treat', phone: 'home-hero',
    text: 'PhysioMax patients were booking, but the appointments were missing from Analytics. I traced the gap to a setting in the booking software.',
  },
] satisfies Array<{ id: ServiceId; label: string; slug: string; desktop: string; phone: string; text: string }>;

function Arrow() {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d="M3 12h17m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export function Statement() {
  return (
    <section className={s.layout} aria-labelledby="services-h">
      <div className={s.copy}>
        <h2 id="services-h">What do you <em>have in mind?</em></h2>
        <p>I’m Kareem Hassanein. I work directly with business owners in Canada and the US.</p>
        <div className={s.links}>
          <Link href="/about">About me<Arrow /></Link>
          <Link href="/pricing#problem-first">Services and prices<Arrow /></Link>
        </div>
      </div>
      <PreviewList className={s.examples}>
        {starts.map(({ id, label, slug, desktop, phone, text }) => {
          const c = requireCase(slug);
          return (
            <li key={id} data-example={id}>
              <div className={s.art}>
                <Picture className={s.sheet} media={pickStill(c, desktop + '--desktop')} sizes="(max-width: 599px) 22vw, 145px" />
                {slug === 'travel-journal' ? (
                  <Image unoptimized className={s.portrait} src="/identity/journal/terrace.webp" width={720} height={960}
                    alt="David and Daria together on a terrace overlooking the water." />
                ) : <Picture className={s.phone} media={pickStill(c, phone + '--phone')} sizes="40px" />}
              </div>
              <h3><Link href={`/services#${id}`}>{label}<Arrow /></Link></h3>
              <p>{text}</p>
            </li>
          );
        })}
      </PreviewList>
    </section>
  );
}
