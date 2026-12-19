'use client';

import Link from 'next/link';
import { prefersReducedMotion } from '@/lib/useReducedMotion';
import { SITE } from '@/content/site';
import { usePageChoice } from '@/components/ui/ChoiceGroup';
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import styles from './ProblemFirst.module.css';

export type ProblemChip = { slug: string; short: string; ground: string; accent: string };

export type ProblemItem = {
  id: string;
  say: string;
  offer?: { id: string; label: string; name: string; price: string };
  include?: string;
  note: string;
  cases: ProblemChip[];
};

function Answer({ item }: { item: ProblemItem }) {
  return (
    <div className={styles.answer} key={item.id}>
      {item.offer ? (
        <>
          <p className={styles.answerLabel}>{item.offer.label}</p>
          <p className={styles.offerLine}>
            <span className={styles.offerName}>{item.offer.name}</span>
            <span className={styles.offerPrice}>{item.offer.price}</span>
          </p>
        </>
      ) : (
        <p className={styles.offerName}>{item.id === 'app' ? 'Planning a first version' : 'Finding the cause'}</p>
      )}
      {item.include ? <p className={styles.include}>{item.include}</p> : null}
      <p className={styles.note}>{item.note}</p>
      <div className={styles.foot}>
        {item.cases.length ? (
          <ul className={styles.cases} aria-label="From the work">
            {item.cases.map((c) => (
              <li key={c.slug}>
                <Link href={`/work/${c.slug}`} className={styles.case} style={{ '--dot': c.ground, '--dot-ring': c.accent } as CSSProperties}>
                  <span className={styles.dot} aria-hidden="true" />
                  {c.short}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <Link
          href={item.offer ? `#${item.offer.id}` : SITE.bookingHref}
          className={styles.go}
          data-open-included={item.offer ? '' : undefined}
        >
          {item.offer ? 'See the offer' : 'Book a call'}
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {!item.offer ? (
              <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M8 2.5v10M4 8.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </Link>
      </div>
    </div>
  );
}

/**
 * The problem in the owner's words on the left, the place to start on the right. On a phone the
 * answer opens under the line that was tapped. A marker slides to the chosen line.
 */
export function ProblemFirst({ items }: { items: ProblemItem[] }) {
  const [choice, choose] = usePageChoice('pricing');
  const current = Math.max(0, items.findIndex((item) => item.id === choice));
  const list = useRef<HTMLOListElement>(null);
  const selectedTop = useRef<number | null>(null);
  const item = items[current];

  function select(index: number, button: HTMLButtonElement) {
    if (index === current) return;
    selectedTop.current = button.getBoundingClientRect().top;
    choose(items[index].id);
  }

  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const button = el.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!button) return;
    const measure = () => {
      el.style.setProperty('--mark-y', `${button.offsetTop}px`);
      el.style.setProperty('--mark-h', `${button.offsetHeight}px`);
      el.dataset.measured = '';
    };
    measure();

    const previousTop = selectedTop.current;
    selectedTop.current = null;
    const answer = button.nextElementSibling;
    if (previousTop !== null && answer?.getClientRects().length) {
      // On narrow screens, folding the previous answer can move the tapped
      // line above the header. Keep it under the finger before the next paint.
      const shift = button.getBoundingClientRect().top - previousTop;
      if (Math.abs(shift) > 0.5) window.scrollBy({ top: shift, behavior: 'instant' });

      // Reveal just enough of a low answer, keeping its question in view.
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const room = button.getBoundingClientRect().top - padding;
      const overflow = answer.getBoundingClientRect().bottom + 16 - window.innerHeight;
      const delta = Math.min(room, Math.max(0, overflow));
      if (Math.abs(delta) > 1) {
        window.scrollBy({ top: delta, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
      }
    }

    const resize = new ResizeObserver(measure);
    resize.observe(el);
    void document.fonts.ready.then(measure);
    return () => resize.disconnect();
  }, [current]);

  return (
    <div className={styles.layout}>
      <ol ref={list} className={styles.list}>
        <span className={styles.marker} aria-hidden="true" />
        {items.map((it, i) => (
          <li key={it.id} className={styles.row} data-current={i === current || undefined}>
            <button type="button" className={styles.say} aria-pressed={i === current} aria-controls={i === current ? `answer-${it.id} problem-answer` : undefined} onClick={(event) => select(i, event.currentTarget)}>
              {it.say}
            </button>
            {i === current ? (
              <div className={styles.inline} id={`answer-${it.id}`}>
                <Answer item={it} />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <div id="problem-answer" className={styles.side} aria-live="polite">
        <Answer item={item} />
      </div>
    </div>
  );
}
