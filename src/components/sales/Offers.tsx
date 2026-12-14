import { Disclosure } from '@/components/ui/Disclosure';
import type { Offer } from '@/content/offers';
import { splitPrice } from './style';
import styles from './Offers.module.css';

function Price({ price }: { price: string }) {
  const { from, figure, suffix } = splitPrice(price);
  return (
    <p className={styles.price}>
      {from ? <span className={styles.small}>from</span> : null}
      <span className={styles.figure}>{figure}</span>
      {suffix ? <span className={styles.small}>{suffix}</span> : null}
    </p>
  );
}

/** "Grow: Google profile, ..." sets its plan name in bold; plain lines stay plain. */
function Includes({ items }: { items: string[] }) {
  return (
    <ul className={styles.includes}>
      {items.map((s) => {
        const m = /^([^:]{2,40}):\s(.+)$/.exec(s);
        return (
          <li key={s}>
            {m ? (
              <>
                <strong>{m[1]}:</strong> {m[2]}
              </>
            ) : (
              s
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** One offer: what it is for, its price, what is included and how payment works. */
export function OfferRow({ offer }: { offer: Offer }) {
  const id = `offer-${offer.id}`;
  return (
    <article className={styles.row} id={offer.id} aria-labelledby={id}>
      <div className={styles.heading}>
        <h2 id={id} className={styles.name}>
          {offer.name}
        </h2>
        <div className={styles.priceBlock}>
          <Price price={offer.price} />
          {offer.priceNote ? <p className={styles.priceNote}>{offer.priceNote}</p> : null}
        </div>
      </div>
      <div className={styles.description}>
        <p className={styles.summary}>{offer.summary}</p>
        <p className={styles.terms}>{offer.terms}</p>
        <Disclosure title="What’s included" compact className={styles.included}>
          <Includes items={offer.includes} />
        </Disclosure>
      </div>
    </article>
  );
}
