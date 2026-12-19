import Link from 'next/link';
import { CallTitle } from '@/components/pages/CallInvitation';
import { Keep } from '@/components/pages/Keep';
import { RequestForm } from '@/components/pages/RequestForm';
import { CopyEmail } from '@/components/ui/CopyEmail';
import { SITE } from '@/content/site';
import { pageMeta } from '@/lib/meta';
import styles from './page.module.css';

export const metadata = pageMeta({
  title: 'Book a call',
  description:
    'Bring an idea, a project or a problem you’re still figuring out. I reply within one business day to set up a 20-minute call.',
  path: '/book',
});

export default function BookPage() {
  return (
    <div className={styles.page}>
      <div className={`container ${styles.layout}`}>
        <header className={styles.head}>
          <h1><CallTitle /></h1>
          <p>Tell me what you want to build or improve. I reply within one business day to set up a <Keep>20-minute call.</Keep></p>
        </header>
        <section className={`paper ${styles.card}`} data-form-card="" data-theme="light" aria-label="Send a request">
          <RequestForm email={SITE.email} />
        </section>
        <aside className={styles.aside} aria-labelledby="email-title">
          <h2 id="email-title">Write to me</h2>
          <CopyEmail />
          <Link href="/privacy" className={styles.privacy}>How I use your information</Link>
        </aside>
      </div>
    </div>
  );
}
