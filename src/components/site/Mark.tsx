import { SITE } from '@/content/site';
import s from './Mark.module.css';

/** The name and the logo use the same lettering at every size. */
export function Mark() {
  return (
    <span className={s.mark} data-wordmark>
      <span className="sr-only">{SITE.name}</span>
    </span>
  );
}
