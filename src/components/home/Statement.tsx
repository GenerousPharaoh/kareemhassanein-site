import Link from 'next/link';
import { SERVICE_AREAS } from '@/content/workFilters';
import s from './Statement.module.css';

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export function Statement() {
  return (
    <section className="paper" aria-labelledby="services-h" data-theme="light">
      <div className="container">
        <div className={s.copy}>
          <h2 id="services-h">Services</h2>
          <nav className={s.links} aria-labelledby="services-h">
            {SERVICE_AREAS.map(({ id, label }) => (
              <Link key={id} href={`/services#${id}`} prefetch={false}>{label}<Arrow /></Link>
            ))}
          </nav>
          <div className={s.caption}>
            <p>I’m Kareem Hassanein. I’ve worked in healthcare for 13 years, across different roles.</p>
            <Link href="/about">More about me<Arrow /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
