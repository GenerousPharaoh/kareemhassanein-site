import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import { Footer } from '@/components/site/Footer';
import { Header } from '@/components/site/Header';
import { CASES } from '@/content/cases';
import { toneOf } from '@/lib/palette';
import { SmoothScroll } from '@/components/site/SmoothScroll';
import { PageTransition } from '@/components/site/PageTransition';
import { MotionPreference } from '@/components/site/MotionPreference';
import { SITE_IMAGE } from '@/lib/meta';
import { SITE } from '@/content/site';
import { SERVICE_AREAS } from '@/content/workFilters';
import './globals.css';

// One family for everything: Mona Sans, a grotesk with weight and width axes (the width axis sets
// the large project names a touch narrower than the text).
const sans = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-mona', display: 'swap' });
// Reuse Next's primary family with a fallback matched to case titles at 90% width.
// A second next/font declaration would emit a duplicate copy of the font files.
const narrowFamily = `${sans.style.fontFamily.split(',')[0]}, 'Mona Sans Narrow Fallback', Arial, sans-serif`;
const wordmarkFamily = `${sans.style.fontFamily.split(',')[0]}, 'Mona Sans Wordmark Fallback', Arial, sans-serif`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} · ${SITE.descriptor}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'en_CA',
    images: [SITE_IMAGE],
  },
  twitter: { card: 'summary_large_image', images: [SITE_IMAGE] },
  // Lets search results show the large image and a full-length excerpt.
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
};

export const viewport: Viewport = {
  themeColor: '#102632',
  viewportFit: 'cover',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': SITE.url + '/#website',
      name: SITE.name,
      url: SITE.url,
      inLanguage: 'en-CA',
      description: SITE.description,
      publisher: { '@id': SITE.orgId },
    },
    {
      '@type': 'Person',
      '@id': SITE.personId,
      name: SITE.name,
      url: SITE.url,
      mainEntityOfPage: SITE.url + '/about',
      jobTitle: 'Web designer and digital marketer',
      worksFor: { '@id': SITE.orgId },
      // The facts printed on the About page.
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'Robert Gordon University' },
        { '@type': 'CollegeOrUniversity', name: 'McMaster University' },
      ],
      knowsAbout: ['Web design', 'Web development', 'Search engine optimization', 'AI search', 'Google Ads', 'Conversion tracking', 'Online booking'],
      sameAs: [SITE.linkedin, 'https://www.kinetikarephysio.com'],
    },
    {
      '@type': 'ProfessionalService',
      '@id': SITE.orgId,
      name: SITE.name,
      url: SITE.url,
      email: SITE.email,
      logo: SITE.url + '/identity/kareem-hassanein.svg',
      image: SITE.url + SITE_IMAGE.url,
      description: SITE.description,
      founder: { '@id': SITE.personId },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Services',
        url: SITE.url + '/services',
        itemListElement: SERVICE_AREAS.map(({ id, label }) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service', name: label, url: SITE.url + '/services#' + id,
            provider: { '@id': SITE.orgId },
          },
        })),
      },
      areaServed: [
        { '@type': 'Country', name: 'Canada' },
        { '@type': 'Country', name: 'United States' },
      ],
      address: { '@type': 'PostalAddress', addressLocality: 'Burlington', addressRegion: 'ON', addressCountry: 'CA' },
    },
  ],
};

// The pages that open on a light ground. The header is served in dark type on these, where it used to
// arrive in the dark stage's colours and change once the scripts started.
const LIGHT_TOPS = ['/about', '/work', ...CASES.filter((c) => toneOf(c.palette) === 'light').map((c) => `/work/${c.slug}`)];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={sans.variable} style={{ ['--font-mona-narrow' as string]: narrowFamily, ['--font-mona-wordmark' as string]: wordmarkFamily }} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "(()=>{let off=matchMedia('(prefers-reduced-motion: reduce)').matches;try{off=off||localStorage.getItem('kh-motion')==='off'}catch{}document.documentElement.dataset.motion=off?'off':'on';if(!off&&location.pathname==='/'&&!location.hash&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')document.documentElement.dataset.opening='';try{if(performance.getEntriesByType('navigation')[0]?.type==='back_forward'&&history.scrollRestoration==='manual'){const k=history.state&&history.state.__khEntry,y=k&&sessionStorage.getItem('kh-scroll:'+k);if(y)addEventListener('DOMContentLoaded',()=>scrollTo(0,+y),{once:true})}}catch{}})()" }} />
      </head>
      <body id="top">
        <MotionPreference />
        <Header lightTops={LIGHT_TOPS} />
        <main id="main">{children}</main>
        <Footer />
        <SmoothScroll />
        <PageTransition />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  );
}
