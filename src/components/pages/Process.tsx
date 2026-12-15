'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ProcessIllustration } from './ProcessIllustration';
import { useProcessDrawing } from './useProcessDrawing';
import s from './Process.module.css';

type Topic = { name: string; text: string; link?: { href: string; label: string } };

export function Process({ topics }: { topics: Topic[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useProcessDrawing(root, setActive);

  return (
    <section ref={root} className={`paper sheet-up ${s.section}`} aria-labelledby="how-title" data-process>
      <div className="container">
        <div id="how-i-work" className={s.intro}>
          <h2 id="how-title" className={s.heading}>How I work with you</h2>
          <p className={s.text}>
            I share the work as I go. You try working previews on your own screen, ask for changes directly, and see everything tested before it goes live.
          </p>
        </div>
        <div className={s.layout}>
          <div className={s.drawing} data-process-drawing data-active={active}>
            <div className={s.frame}>
              <ProcessIllustration />
              <nav className={s.index} aria-label="How I work">
                {topics.map((topic, i) => (
                  <a key={topic.name} data-section-link href={`#process-${i + 1}`} aria-current={i === active ? 'location' : undefined} className={s.indexLink}>{topic.name}</a>
                ))}
              </nav>
            </div>
          </div>
          <ul className={s.steps}>
            {topics.map(({ name, text, link }, i) => (
              <li
                key={name}
                id={`process-${i + 1}`}
                className={s.step}
                data-process-step
                data-current={i === active ? '' : undefined}
              >
                <h3 className={s.name} tabIndex={-1}>{name}</h3>
                <p className={s.text}>{text}</p>
                {link ? <Link href={link.href} className={s.more}>{link.label}<span aria-hidden="true">↗</span></Link> : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
