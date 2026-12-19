import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CaseCard } from '@/components/pages/CaseCard';
import { ContentsSpy } from '@/components/pages/ContentsSpy';
import { CallInvitation } from '@/components/pages/CallInvitation';
import { ArticleData } from '@/components/site/StructuredData';
import { pageMeta, SITE_IMAGE } from '@/lib/meta';
import { NoteBody, NoteTitle } from '@/components/pages/NoteBody';
import { NoteCover } from '@/components/pages/NoteCover';
import { Disclosure } from '@/components/ui/Disclosure';
import { caseBySlug } from '@/content/cases';
import { NOTES, noteBySlug, type Block } from '@/content/notes';
import { SITE } from '@/content/site';
import styles from './page.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return NOTES.map((n) => ({ slug: n.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const note = noteBySlug(slug);
  if (!note) return {};
  return pageMeta({ title: note.searchTitle ?? note.title, description: note.summary, path: `/notes/${note.slug}`, type: 'article' });
}

type Heading = Extract<Block, { type: 'h2' }>;

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const note = noteBySlug(slug);
  if (!note) notFound();

  const cases = note.cases.map(caseBySlug).filter((c) => c !== undefined);
  const resources = note.related ?? [
    { href: '/services#search-and-ads', label: 'Search and advertising' },
    { href: '/services#enquiries-and-booking', label: 'Enquiries, booking and tracking' },
    { href: '/pricing#fixes', label: 'Prices for one-off fixes' },
  ];
  const contents = note.body.filter((b): b is Heading => b.type === 'h2');
  const contentsLinks = (
    <ol className={styles.contentsList}>
      {contents.map((h) => (
        <li key={h.id}>
          <a href={`#${h.id}`} className={styles.contentsLink}>
            <span>{h.text}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <article className={styles.article}>
      <header className={`container ${styles.head}`}>
        <div className={styles.headText}>
          <Link href="/notes" className={styles.back}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13 8H3.5M7.5 4l-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Notes
          </Link>
          <p className={`t-label ${styles.audience}`}>
            {note.audience}
          </p>
          <h1 className={styles.title}>
            <NoteTitle text={note.title} tailClassName={styles.titleTail} />
          </h1>
          <p className={`t-lede ${styles.standfirst}`}>
            {note.summary}
          </p>
          <p className={styles.byline}>
            <Link href="/about" className={styles.author}>{SITE.name}</Link>
            <span className={styles.when}>
              <time dateTime={note.month}>{note.monthLabel}</time>
            </span>
          </p>
        </div>
        {/* The same cover as on the notes list, so opening the note carries it here */}
        <NoteCover slug={note.slug} cases={cases} className={styles.cover} sizes="(min-width: 960px) min(162px, 13vw), min(162px, 29vw)" priority />
      </header>

      <div className="container">
        <div className={styles.layout}>
          <ContentsSpy className={styles.contents} label="In this note">
            <p className="t-label">In this note</p>
            {contentsLinks}
          </ContentsSpy>
          <div className={styles.main}>
            <Disclosure title="In this note" className={styles.mobileContents} compact heading={2}>
              <nav aria-label="In this note">{contentsLinks}</nav>
            </Disclosure>
            <NoteBody blocks={note.body} />
            <p className={styles.signoff}>
              <span className={styles.signoffRule} aria-hidden="true" />
              {SITE.name}, {SITE.location}
            </p>
          </div>
        </div>
      </div>

      <footer className={styles.end} aria-labelledby="end-title">
        <div className={`container ${styles.endInner}`}>
          <div className={styles.endHead} data-reveal>
            <h2 id="end-title" className="t-h2">
              Related case studies
            </h2>
          </div>
          <div className={styles.cases}>
            {cases.map((c) => (
              <div key={c.slug} data-reveal>
                <CaseCard item={c} />
              </div>
            ))}
          </div>
          <nav className={styles.resources} aria-label="Related services">
            {resources.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
        </div>
      </footer>
      <CallInvitation
        id="note-call"
        text={note.invitation ?? 'We can check what your reports count as a lead or a booking.'}
        track={`note-book-${note.slug}`}
      />

      <ArticleData section="/notes" slug={note.slug} title={note.title} description={note.summary}
        published={note.published} image={SITE_IMAGE.url} />
    </article>
  );
}
