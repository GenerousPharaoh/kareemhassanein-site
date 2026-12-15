import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrowserFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { Picture } from '@/components/media/Picture';
import { CloseCall } from '@/components/sales/CloseCall';
import { pickLoop, pickStill, requireCase } from '@/components/sales/pick';
import { paletteVars } from '@/components/sales/style';
import type { CaseStudy } from '@/content/cases';
import { SERVICE_AREAS, type ServiceId } from '@/content/workFilters';
import { pageMeta } from '@/lib/meta';
import { toneOf } from '@/lib/palette';
import styles from './page.module.css';

const introduction = 'I build websites, online stores, portfolios and web apps. You can hire me for one project or for ongoing marketing, including SEO, AI search and Google Ads.';

export const metadata = pageMeta({
  title: 'Web design and SEO in Burlington, Ontario',
  description:
    'I build websites, online stores, portfolios and web apps from Burlington, Ontario. Hire me for one project or for ongoing SEO, AI search and Google Ads.',
  path: '/services',
});

type Service = {
  body: ReactNode;
  search?: string;
  detail?: string;
  link: { href: string; label: string };
  from: CaseStudy;
  media: ReactNode;
};

const Down = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 3v9m-3.5-3.5L8 12l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// The opening shows the condition finder. Here the illustrated plates
// frame the actual site at the appropriate screen size.
function PracticePreview({ practice }: { practice: CaseStudy }) {
  return (
    <div className={styles.plates} data-browser-frame>
      <picture>
        <source media="(max-width: 600px)" width="1254" height="1254"
          srcSet="/identity/kinetikare-portrait-640.webp 640w, /identity/kinetikare-portrait-1000.webp 1000w, /identity/kinetikare-portrait-1254.webp 1254w"
          sizes="90vw" />
        <img alt="" src="/identity/kinetikare-1440.webp" width="2022" height="778"
          srcSet="/identity/kinetikare-960.webp 960w, /identity/kinetikare-1440.webp 1440w, /identity/kinetikare-2022.webp 2022w"
          sizes="(min-width: 900px) min(60vw, 985px), 106vw" loading="lazy" decoding="async" />
      </picture>
      <div className={styles.display}>
        <LoopVideo loop={practice.hero} alternate={{ media: '(max-width: 600px)', loop: pickLoop(practice, 'hero-drift--phone') }} />
      </div>
    </div>
  );
}

export default function ServicesPage() {
  const practice = requireCase('kinetikare');
  const clinic = requireCase('endorphins');
  const physio = requireCase('physiomax');
  const folio = requireCase('folio');

  const content: Record<ServiceId, Service> = {
    'websites': {
      body: 'I plan the pages, organise the content, design the layouts and build the site. That covers new websites, rebuilds and changes to an existing online store.',
      detail: 'You see design options before anything is built, and you approve the wording and the design before launch.',
      link: { href: '/work/techniques-combat', label: 'See my Shopify updates' },
      from: practice,
      media: <PracticePreview practice={practice} />,
    },
    'interactive-tools': {
      body: <>I build tools for websites and private apps. The new <Link href="/work/tax-relief-counsel#case-screens">Tax Relief Counsel website</Link> lets visitors look up an IRS notice by number. In Folio, a job seeker can compare pay and track applications.</>,
      detail: 'The Folio demo uses fictional data.',
      link: { href: '/work/folio#case-learning', label: 'How Folio learns' },
      from: folio,
      media: <LoopVideo loop={pickLoop(folio, 'evidence--desktop')} />,
    },
    'search-and-ads': {
      search: 'I write pages that answer your customers’ questions, manage your Google Business Profile and check how your business appears in search results and AI answers.',
      body: 'I manage campaigns, build landing pages and check which ads lead to enquiries, bookings or sales.',
      detail: 'You pay the ad spend directly to Google, separately from my fee.',
      link: { href: '/notes/google-ads-leads-button-clicks', label: 'Read how I check ad tracking' },
      from: clinic,
      media: <Picture media={pickStill(clinic, 'lp-physio--desktop')} sizes="(min-width: 900px) 52vw, 92vw" />,
    },
    'enquiries-and-booking': {
      body: 'I connect your forms and booking system to the tools your team uses to follow up. I test where each enquiry arrives and what information comes through.',
      detail: 'I check whether your reports count completed requests and confirmed bookings or just clicks.',
      link: { href: '/notes/new-patients-from-website-and-ads', label: 'How I track bookings' },
      from: physio,
      media: <LoopVideo loop={pickLoop(physio, 'treat-chart--desktop')} />,
    },
  };
  const services = SERVICE_AREAS.map(({ id, label }) => ({ id, label, ...content[id] }));

  return (
    <>
      <div className={`container ${styles.overview}`}>
        <header className={styles.head}>
          <h1 className={styles.headline}>Services</h1>
          <p className={`t-lede ${styles.summary}`}>{introduction}</p>
        </header>
        <nav className={styles.toc} aria-label="Services on this page">
          {SERVICE_AREAS.map(({ id, label }) => (
            <a key={id} href={`#${id}`}>{label}<Down /></a>
          ))}
          <Link id="service-prices" href="/pricing" data-track="services-pricing">What it costs<svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 12l8-8M5 4h7v7" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
          </svg></Link>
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
                  {service.id === 'websites' ? service.media : (
                    <BrowserFrame domain={service.from.domain} className={styles.browser}>
                      {service.media}
                    </BrowserFrame>
                  )}
                </div>
              </figure>
            </div>
          </section>
        ))}
      </div>

      <CloseCall id="services-close" track="services-close" title="Tell me what you have in mind." text="I’ll set aside 20 minutes to discuss your website, online store or marketing." />
    </>
  );
}
