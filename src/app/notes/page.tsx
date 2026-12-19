import Link from 'next/link';
import { CloseBand } from '@/components/pages/CloseBand';
import { CollectionData } from '@/components/site/StructuredData';
import { pageMeta } from '@/lib/meta';
import { NoteTitle } from '@/components/pages/NoteBody';
import { NoteCover } from '@/components/pages/NoteCover';
import { caseBySlug } from '@/content/cases';
import { NOTES } from '@/content/notes';
import styles from './page.module.css';

export const metadata = pageMeta({
  title: 'Notes on web design, ads and tracking',
  description:
    'How to decide between a website fix and a rebuild, check what Google Ads counts as a lead and trace bookings back to your marketing.',
  path: '/notes',
});

export default function NotesPage() {
  return (
    <>
      <CollectionData path="/notes" name="Notes from the work" items={NOTES} />
      <div className={`container ${styles.page}`}>
        <header className={styles.head}>
          <h1 className={styles.heading}>Notes from the work</h1>
          <p className="t-lede">How I decide what to change on a website and check what happens after someone clicks an ad.</p>
        </header>

        <ul className={styles.list}>
          {NOTES.map((note, i) => {
            const cases = note.cases.map(caseBySlug).filter((c) => c !== undefined);
            return (
              <li key={note.slug} className={styles.item}>
                <Link href={`/notes/${note.slug}`} className={styles.link} aria-labelledby={`${note.slug}-title`}>
                  <div className={styles.text}>
                    <p className={styles.meta}>{note.audience}</p>
                    <h2 className={styles.title} id={`${note.slug}-title`}>
                      <NoteTitle text={note.title} tailClassName={styles.titleTail} />
                    </h2>
                    <p className={styles.summary}>{note.summary}</p>
                  </div>
                  <NoteCover slug={note.slug} cases={cases} className={styles.cover} sizes="(min-width: 1200px) 162px, (min-width: 850px) 14vw, min(162px, 29vw)" priority={i === 0} />
                  <div className={styles.foot}>
                    <time className={styles.meta} dateTime={note.month}>{note.monthLabel}</time>
                    <span className={styles.read}>
                      Read the note
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <CloseBand
        title="What would you like to check?"
        line={
          <>
            Bring your website address or get a <Link href="/look">first look</Link> now.
          </>
        }
        track="notes-close"
      />
    </>
  );
}
