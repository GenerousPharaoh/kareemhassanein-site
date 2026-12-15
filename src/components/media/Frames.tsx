import type { ReactNode } from 'react';
import styles from './Frames.module.css';

/** Private projects pass an empty domain to keep their address out of the page. */
export function BrowserFrame({ domain, children, className }: { domain?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`${styles.browser} ${className ?? ''}`} data-browser-frame>
      <div className={styles.bar} aria-hidden="true">
        {domain ? <span className={styles.url}>{domain}</span> : (
          <span className={styles.url}>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2.75" y="7" width="10.5" height="7.5" rx="2" />
              <path d="M5 7V4.5a3 3 0 0 1 6 0V7" />
            </svg>
            Private
          </span>
        )}
      </div>
      <div className={styles.viewport}>{children}</div>
    </div>
  );
}

/**
 * A phone outline whose bezel and corners scale with its width. The outer box is the size
 * container (an element cannot query itself), so size and place the phone with className.
 */
export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`${styles.phoneBox} ${className ?? ''}`} data-phone-frame>
      <div className={styles.phone}>
        <div className={styles.screen}>{children}</div>
      </div>
    </div>
  );
}

/** A bare screen with rounded corners, for crops of a page. */
export function ScreenFrame({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.screenFrame} ${className ?? ''}`}>{children}</div>;
}
