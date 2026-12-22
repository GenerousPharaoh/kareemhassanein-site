import type { CSSProperties, ReactNode } from 'react';
import previews from '@/content/service-previews.json';
import Link from 'next/link';
import { BrowserFrame } from '@/components/media/Frames';
import { LoopVideo } from '@/components/media/LoopVideo';
import { CloseCall } from '@/components/sales/CloseCall';
import { pickLoop, requireCase } from '@/components/sales/pick';
import { paletteVars } from '@/components/sales/style';
import type { CaseStudy } from '@/content/cases';
import { SERVICE_AREAS, type ServiceId } from '@/content/workFilters';
import { pageMeta } from '@/lib/meta';
import { toneOf } from '@/lib/palette';
import styles from './page.module.css';

const introduction = 'I design and build websites, stores and apps. You can bring me a project you’ve planned, an idea you want to explore or a problem with your current site or marketing.';

export const metadata = pageMeta({
  title: 'Web design and SEO in Burlington, Ontario',
  description:
    'I build websites, online stores, portfolios and web apps from Burlington, Ontario. Hire me for one project or for ongoing SEO, AI search and Google Ads.',
  path: '/services',
});

type Service = {
  body: ReactNode;
  search?: string;
  detail?: ReactNode;
  next: { href: string; label: string };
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
      body: 'I start with what you want people to see, understand or buy. I plan the pages, organise your material and design and build the site, from a personal portfolio to an online store.',
      detail: <>I help you decide <Link href="/notes/fix-or-rebuild-a-website">what to keep and what to rebuild</Link>. You try the new version on your own screen while the current site stays open.</>,
      next: { href: '/pricing#website', label: 'Website pricing' },
      link: { href: '/work/techniques-combat', label: 'See my Shopify updates' },
      from: practice,
      media: <PracticePreview practice={practice} />,
    },
    'interactive-tools': {
      body: <>Show me a task that takes up too much of your day. I’ll work through it with you and build a tool for your team or your customers. For <Link href="/work/tax-relief-counsel#case-screens">Tax Relief Counsel</Link>, I built a way to look up an IRS letter by number.</>,
      detail: 'Folio began with a daily job search. The app checks new roles against the applicant’s experience and flags what needs a closer look. The demo uses fictional data.',
      next: { href: '/book', label: 'Discuss an app' },
      link: { href: '/work/folio#case-learning', label: 'How Folio learns' },
      from: folio,
      media: <LoopVideo loop={pickLoop(folio, 'evidence--desktop')} />,
    },
    'search-and-ads': {
      search: 'I write pages that answer your customers’ questions, manage your Google Business Profile and check how your business appears in search results and AI answers.',
      body: 'I manage campaigns and landing pages, check what turns into business and adjust spending around the work you want and can take on.',
      next: { href: '/pricing#monthly', label: 'Monthly plans' },
      detail: 'You pay the ad spend directly to Google, separately from my fee.',
      link: { href: '/notes/google-ads-leads-button-clicks', label: 'Read how I check ad tracking' },
      from: clinic,
      media: <LoopVideo loop={pickLoop(clinic, 'lp-scene--desktop')} />,
    },
    'enquiries-and-booking': {
      body: 'If your reports show more enquiries than your team receives, I trace a request from the form to the inbox or booking system and check where the numbers diverge.',
      next: { href: '/pricing#fixes', label: 'One-off fixes' },
      detail: 'I also build forms and booking tools. At PhysioMax, a patient can choose where it hurts, see who treats it and book with that person.',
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
                <Link href={service.next.href} className={styles.link}>{service.next.label}</Link>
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
                <div data-case-preview={service.from.slug} style={{
                  '--poster': `url(${previews[service.from.slug as keyof typeof previews]})`,
                  '--portrait': service.id === 'websites' ? `url(${previews.phone})` : undefined,
                } as CSSProperties}>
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

      <CloseCall id="services-close" track="services-close" title="Tell me what you have in mind." text="In 20 minutes, we can look at what you have and decide where to start." />
    </>
  );
}
