import { headers } from 'next/headers';
import { Suspense } from 'react';
import { CloseBand } from '@/components/pages/CloseBand';
import { enter } from '@/components/pages/enter';
import { PageHead } from '@/components/pages/PageHead';
import { LookForm } from '@/components/look/LookForm';
import { Looking, ReportError, ReportView } from '@/components/look/Report';
import { allowLook, clientIp } from '@/lib/look/limit';
import { look, LookError, normalizeAddress, type Report } from '@/lib/look/report';
import { pageMeta } from '@/lib/meta';
import styles from './page.module.css';

const metadata = pageMeta({
  title: 'A first look at your site',
  description:
    'An automated check of one public page, covering search details, mobile settings, booking links and tracking tags.',
  path: '/look',
});

export const maxDuration = 20;

const symbols = [
  'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2Zm3 17h2',
  'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2ZM7 2v4m10-4v4M3 9h18m-13 6 2.5 2.5L16 12',
  'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
  'M4 4h16m-8 0v13m-4 0h8M4 20h16',
];

const LOOKS_FOR = [
  { title: 'Search details', text: 'The page title and description, which address search engines should use and whether they can read the page.' },
  { title: 'On a phone', text: 'Mobile settings, page size, images without set dimensions, the main heading and server response time.' },
  { title: 'Booking or intake', text: 'Where your booking links lead, whether visitors can tap to call and whether the page links to a privacy policy.' },
  { title: 'Tracking tags', text: 'Signs of missing or duplicate tags and Google Ads conversions triggered by a click.' },
  { title: 'Wording', text: 'The words a regulator may question.' },
];

export async function generateMetadata({ searchParams }: Props) {
  // Only the blank form belongs in search results. Reports use the same clean share URL.
  return (await searchParams).url ? { ...metadata, robots: { index: false, follow: false } } : metadata;
}

const hostOf = (url: string) => {
  try {
    return normalizeAddress(url).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
};

async function read(url: string): Promise<{ report: Report } | { message: string }> {
  try {
    return { report: await look(url) };
  } catch (error) {
    return { message: error instanceof LookError ? error.message : 'The page could not be read.' };
  }
}

async function Result({ url, host }: { url: string; host: string }) {
  const ip = clientIp(await headers());
  if (!allowLook(ip)) return <ReportError host={host} message="Too many looks from here for now. Try again in a few minutes, or book a call and I will look with you." />;
  const outcome = await read(url);
  return 'report' in outcome ? <ReportView report={outcome.report} /> : <ReportError host={host} message={outcome.message} />;
}

type Props = { searchParams: Promise<{ url?: string | string[] }> };

export default async function LookPage({ searchParams }: Props) {
  const params = await searchParams;
  const url = (typeof params.url === 'string' ? params.url : '').trim().slice(0, 500);
  const site = url ? hostOf(url) : undefined;
  const host = site ?? url.slice(0, 80);

  return (
    <>
      <div className={`container ${styles.top}`}>
        <PageHead
          label="First look"
          title="A first look at your site."
          lede="This automated check reads one public page for search details, mobile settings, booking links and tracking tags."
          measure="wide"
        >
          <LookForm initial={url} track="look" large onPage />
        </PageHead>
        {!url && (
          <section className={`paper ${styles.looksFor}`} aria-labelledby="looks-for" data-enter style={enter(4)}>
            <h2 id="looks-for" className={styles.looksForTitle}>
              What it reads
            </h2>
            <ul className={styles.list}>
              {LOOKS_FOR.map((item, index) => (
                <li key={item.title} className={styles.item}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={symbols[index]} />
                  </svg>
                  <h3 className={styles.itemTitle}>{item.title}</h3>
                  <p className={styles.itemText}>{item.text}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {url && (
        <Suspense key={url} fallback={<Looking host={host} />}>
          <Result url={url} host={host} />
        </Suspense>
      )}

      <CloseBand
        site={site}
        line="We’ll go through your page together and decide what to fix first."
        track="look-close"
      />
    </>
  );
}
