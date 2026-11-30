import Link from 'next/link';
import { BrowserFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { CloseCall } from '@/components/sales/CloseCall';
import { Hero } from '@/components/sales/Hero';
import { pickLoop, pickStill, requireCase } from '@/components/sales/pick';
import { PriceLine } from '@/components/sales/PriceLine';
import { paletteVars } from '@/components/sales/style';
import { Exhibit } from '@/components/work/Exhibit';
import type { CaseStudy } from '@/content/cases';
import { SERVICES } from '@/content/site';
import type { Loop, Still } from '@/lib/media';
import { pageMeta } from '@/lib/meta';
import { toneOf } from '@/lib/palette';
import styles from './page.module.css';

export const metadata = pageMeta({
  title: 'Websites, online stores, search and ads',
  description: 'I design and build websites and online stores, manage search and Google Ads, and connect forms, booking and tracking. Project work and ongoing support.',
  path: '/services',
});

type Service = {
  id: string;
  title: string;
  body: string;
  detail: string;
  link: { href: string; label: string };
  from: CaseStudy;
  media: Loop | Still;
};

const isLoop = (media: Loop | Still): media is Loop => 'poster' in media;

export default function ServicesPage() {
  const store = requireCase('techniques-combat');
  const clinic = requireCase('endorphins');
  const physio = requireCase('physiomax');

  const services: Service[] = [
    {
      id: 'websites',
      title: 'Websites and online stores',
      body: 'I plan the pages, organize the content, design the layouts and build the site. That covers new websites, rebuilds and changes to an existing online store.',
      detail: 'You see design options before anything is built, and you approve the wording and the design before launch.',
      link: { href: `/work/${store.slug}`, label: 'See a store redesign' },
      from: store,
      media: pickLoop(store, 'hero-film--desktop'),
    },
    {
      id: 'search-and-ads',
      title: 'Search and advertising',
      body: 'I look after Google profiles, search, landing pages and Google Ads. I check the search terms, the pages visitors land on and what is being recorded as a conversion.',
      detail: 'You pay the ad spend directly to Google, separately from my fee.',
      link: { href: '/notes/google-ads-leads-button-clicks', label: 'Read how I check ad tracking' },
      from: clinic,
      media: pickStill(clinic, 'lp-physio--desktop'),
    },
    {
      id: 'enquiries-and-booking',
      title: 'Enquiries, booking and tracking',
      body: 'I connect forms, booking and the tools you use to receive and follow up enquiries. I check what happens after someone clicks: where the request arrives, and which actions your systems can report.',
      detail: 'A completed request or a confirmed booking is counted. A button click is not.',
      link: { href: `/work/${physio.slug}`, label: 'See booking and tracking work' },
      from: physio,
      media: pickLoop(physio, 'treat-chart--desktop'),
    },
  ];

  return (
    <>
      <Hero
        label="Services"
        title={<>Websites, search <em>and ads.</em></>}
        lede="I design and build websites and online stores, manage search and advertising, and connect forms, booking and tracking. You can hire me for one project or for ongoing work."
        track="services-hero"
      />

      <div className={`container ${styles.services}`}>
        {services.map((service) => (
          <section key={service.id} id={service.id} className={styles.service} aria-labelledby={`${service.id}-title`} style={paletteVars(service.from.palette)} data-tone={toneOf(service.from.palette)}>
            <div className={styles.copy} data-reveal>
              <h2 id={`${service.id}-title`} className={styles.title}>{service.title}</h2>
              <p className={styles.body}>{service.body}</p>
              <p className={styles.detail}>{service.detail}</p>
              <Link href={service.link.href} className={styles.link}>
                {service.link.label}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
            <Exhibit className={styles.exhibit}>
              <figure className={styles.stage} data-exhibit>
                <BrowserFrame domain={service.from.domain} className={styles.browser}>
                  {isLoop(service.media) ? <LoopVideo loop={service.media} /> : <Picture media={service.media} sizes="(min-width: 900px) 52vw, 92vw" />}
                </BrowserFrame>
                <figcaption className="sr-only">{`From ${service.from.name}.`}</figcaption>
              </figure>
            </Exhibit>
          </section>
        ))}
      </div>

      <PriceLine id="service-prices" track="services" />

      <section className={`container ${styles.sectors}`} aria-labelledby="sectors-title">
        <h2 id="sectors-title" className={styles.sectorsTitle}>More on my work</h2>
        <ul className={styles.sectorList}>
          {SERVICES.filter((item) => item.href !== '/services').map((item) => (
            <li key={item.href} data-reveal>
              <Link href={item.href} className={styles.sector}>
                <span className={styles.sectorName}>{item.label}</span>
                <span className={styles.sectorNote}>{item.description}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CloseCall id="services-close" track="services-close" title="Tell me what you have in mind." text="Twenty minutes about the site, the store or the marketing you want to build or improve." />
    </>
  );
}
