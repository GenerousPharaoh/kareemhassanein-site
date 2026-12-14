import Link from 'next/link';
import { BrowserFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CloseCall } from '@/components/sales/CloseCall';
import { pickLoop, pickStill, requireCase } from '@/components/sales/pick';
import { PriceLine } from '@/components/sales/PriceLine';
import { paletteVars } from '@/components/sales/style';
import type { CaseStudy } from '@/content/cases';
import { SERVICE_AREAS, type ServiceId } from '@/content/workFilters';
import { SITE } from '@/content/site';
import type { Loop, Still } from '@/lib/media';
import { pageMeta } from '@/lib/meta';
import { toneOf } from '@/lib/palette';
import styles from './page.module.css';

const introduction = 'I build websites, online stores, portfolios and web apps. You can hire me for one project or for ongoing marketing, including SEO, AI search and Google Ads.';

export const metadata = pageMeta({
  title: 'Web design and digital marketing services',
  description: introduction,
  path: '/services',
});

type Service = {
  body: string;
  search?: string;
  detail?: string;
  link: { href: string; label: string };
  from: CaseStudy;
  media: Loop | Still;
};

const isLoop = (media: Loop | Still): media is Loop => 'poster' in media;

const Down = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 3v9m-3.5-3.5L8 12l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function ServicesPage() {
  const store = requireCase('techniques-combat');
  const clinic = requireCase('endorphins');
  const physio = requireCase('physiomax');
  const folio = requireCase('folio');

  const content: Record<ServiceId, Service> = {
    'websites': {
      body: 'I plan the pages, organize the content, design the layouts and build the site. That covers new websites, rebuilds and changes to an existing online store.',
      detail: 'You see design options before anything is built, and you approve the wording and the design before launch.',
      link: { href: `/work/${store.slug}`, label: 'See a store redesign' },
      from: store,
      media: pickLoop(store, 'hero-film--desktop'),
    },
    'interactive-tools': {
      body: folio.intro,
      detail: folio.status,
      link: { href: '/work/folio#case-learning', label: 'How Folio learns' },
      from: folio,
      media: pickLoop(folio, 'evidence--desktop'),
    },
    'search-and-ads': {
      search: 'I write pages that answer your customers’ questions, manage your Google Business Profile and check how your business appears in search results and AI answers.',
      body: 'I manage campaigns, build landing pages and check which ads lead to enquiries, bookings or sales.',
      detail: 'You pay the ad spend directly to Google, separately from my fee.',
      link: { href: '/notes/google-ads-leads-button-clicks', label: 'Read how I check ad tracking' },
      from: clinic,
      media: pickStill(clinic, 'lp-physio--desktop'),
    },
    'enquiries-and-booking': {
      body: 'I connect forms, booking and the tools you use to receive and follow up enquiries. I check what happens after someone clicks: where the request arrives, and which actions your systems can report.',
      detail: 'A completed request or a confirmed booking is counted. A button click is not.',
      link: { href: `/work/${physio.slug}`, label: 'See booking and tracking work' },
      from: physio,
      media: pickLoop(physio, 'treat-chart--desktop'),
    },
  };
  const services = SERVICE_AREAS.map(({ id, label }) => ({ id, label, ...content[id] }));

  return (
    <>
      <div className={`container ${styles.overview}`}>
        <header className={styles.head}>
          <div className={styles.heading}>
            <p className="t-label">Services</p>
            <h1 className={styles.headline}>Web design &amp; digital marketing.</h1>
          </div>
          <div className={styles.summary}>
            <p className="t-lede">
              {introduction}
            </p>
            <ButtonLink href={SITE.bookingHref} variant="text" arrow track="services-hero-book">
              Book a 20-minute call
            </ButtonLink>
          </div>
        </header>
        <nav className={styles.toc} aria-label="Services on this page">
          {SERVICE_AREAS.map(({ id, label }) => (
            <a key={id} href={`#${id}`}>{label}<Down /></a>
          ))}
          <a href="#service-prices">What it costs<Down /></a>
        </nav>
      </div>

      <div className={`container ${styles.services}`}>
        {services.map((service) => (
          <section key={service.id} id={service.id} className={styles.service} data-case-card aria-labelledby={`${service.id}-title`} style={paletteVars(service.from.palette)} data-tone={toneOf(service.from.palette)}>
            <div className={styles.copy}>
              <h2 id={`${service.id}-title`} className={styles.title}>{service.label}</h2>
              {service.search ? (
                <div className={styles.marketing}>
                  <h3>SEO and AI optimisation (AIO)</h3>
                  <p>{service.search}</p>
                  <h3>Google Ads</h3>
                  <p>{service.body}</p>
                </div>
              ) : <p className={styles.body}>{service.body}</p>}
              {service.detail && <p className={styles.detail}>{service.detail}</p>}
              <div className={styles.actions}>
                <Link href={service.link.href} className={styles.link}>
                  {service.link.label}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <Link href={`/work?filter=${service.id}`} className={styles.link} prefetch={false}
                  aria-label={`Case studies: ${service.label}`}>
                  Case studies
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>
            </div>
            <div className={styles.exhibit}>
              <figure className={styles.stage}>
                <figcaption>
                  <Link href={`/work/${service.from.slug}`} className={styles.caseLink}>
                    {service.from.name}
                    <span>Read the case
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </Link>
                </figcaption>
                <div data-case-preview={service.from.slug}>
                  <BrowserFrame domain={service.from.domain} className={styles.browser}>
                    {isLoop(service.media) ? <LoopVideo loop={service.media} /> : <Picture media={service.media} sizes="(min-width: 900px) 52vw, 92vw" />}
                  </BrowserFrame>
                </div>
              </figure>
            </div>
          </section>
        ))}
      </div>

      <PriceLine id="service-prices" track="services" />

      <CloseCall id="services-close" track="services-close" title="Tell me what you have in mind." text="Twenty minutes about the site, the store or the marketing you want to build or improve." />
    </>
  );
}
