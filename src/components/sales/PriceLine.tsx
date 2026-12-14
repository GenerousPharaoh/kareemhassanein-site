import Link from 'next/link';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { OFFERS, PRICE_NOTE } from '@/content/offers';
import { SectionHead } from './SectionHead';
import { splitPrice } from './style';
import styles from './PriceLine.module.css';

/** The prices in one line, with the note on currency and size, and the way to the full list. */
export function PriceLine({ id, track }: { id: string; track: string }) {
  return (
    <section className={`section ${styles.section}`} aria-labelledby={id}>
      <div className={`container ${styles.inner}`}>
        <SectionHead id={id} title="What it costs" intro="Starting prices for projects and ongoing work." split />
        <ul className={styles.line} data-reveal>
          {OFFERS.map((p, n) => {
            const { from, figure, suffix } = splitPrice(p.price);
            return (
              <li key={p.id} className={styles.cell}>
                <Link href={`/pricing#${p.id}`} className={styles.link} data-track={`${track}-price-${n}`}>
                  <span className={styles.label}>{p.name}</span>
                  <span className={styles.price}>
                    {from ? <span className={styles.from}>from</span> : null}
                    <span className={styles.figure}>{figure}</span>
                    {suffix ? <span className={styles.from}>{suffix}</span> : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className={styles.foot}>
          <p className={styles.note}>{PRICE_NOTE}</p>
          <ButtonLink href="/pricing" variant="ghost" arrow track={`${track}-pricing`}>
            See what each includes
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
