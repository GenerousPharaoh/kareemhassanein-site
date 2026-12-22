'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useLayoutEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { ensureEntry, remember } from '@/components/site/history';
import { usePageChoice } from '@/components/ui/ChoiceGroup';
import styles from './LookForm.module.css';

type Props = {
  /** The address already looked at, so the field keeps it. */
  initial?: string;
  /** Where the look is started from, for the analytics label. */
  track: string;
  /** The page's own field is larger and takes focus on arrival. */
  large?: boolean;
  autoFocus?: boolean;
  /** On the look page itself the result arrives below, so the button reads as reading, not going. */
  onPage?: boolean;
};

/**
 * One field: paste an address, get a first look. Without JavaScript it is a plain GET form to /look;
 * with it, the same navigation happens in place and the field shows that the page is being read.
 */
export function LookForm({ initial = '', track, large = false, autoFocus = false, onPage = false }: Props) {
  const router = useRouter();
  const id = useId();
  const [submitted, saveAddress] = usePageChoice('home-look');
  const [draft, setDraft] = useState<string>();
  const value = draft ?? (onPage ? initial : submitted ?? initial);
  const [pending, startTransition] = useTransition();
  const field = useRef<HTMLInputElement>(null);

  // The field follows the address in the page once a look has arrived (state adjusted during render)
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setDraft(undefined);
  }

  // A form push bypasses the site's link transition. Give each report its
  // own scroll entry before it can scroll to the result or overwrite Home.
  useLayoutEffect(() => {
    if (onPage && initial) ensureEntry();
  }, [initial, onPage]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    // Anything after a ? or # is left out of the page's own address, so it never reaches history or logs
    const address = value.trim().split(/[?#]/)[0];
    if (!address) {
      field.current?.focus();
      return;
    }
    remember();
    if (!onPage) saveAddress(address);
    startTransition(() => {
      router.push(`/look?url=${encodeURIComponent(address)}`);
    });
  };

  // While the page is being read, the fallback marks the document (Looking in Report.tsx); CSS reads both.
  const busy = pending;
  return (
    <form className={styles.form} action="/look" method="get" onSubmit={submit} data-large={large || undefined} data-busy={busy || undefined} data-track={track}>
      <label htmlFor={id} className={styles.label}>
        Your site address
      </label>
      <div className={styles.row}>
        <input
          ref={field}
          id={id}
          name="url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="yoursite.com"
          required
          maxLength={300}
          className={styles.input}
          value={value}
          onChange={(e) => setDraft(e.target.value)}
          autoFocus={autoFocus}
          aria-describedby={`${id}-note`}
        />
        <button type="submit" className={styles.button} aria-disabled={busy || undefined}>
          <span className={styles.buttonText} data-state={busy ? 'busy' : 'ready'}>
            <span>{onPage ? 'Check page' : 'First look'}</span>
            <span aria-hidden="true">Reading</span>
          </span>
          <svg className={styles.arrow} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span className={styles.rule} aria-hidden="true" />
      </div>
      <p id={`${id}-note`} className={styles.note}>
        Only public pages. <Link href="/privacy#first-look">How this works</Link>
      </p>
      <p role="status" aria-live="polite" className="sr-only">{busy ? 'Reading the page.' : ''}</p>
    </form>
  );
}
