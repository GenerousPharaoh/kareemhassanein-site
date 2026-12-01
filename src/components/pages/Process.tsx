'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ProcessIllustration } from './ProcessIllustration';
import { useProcessDrawing } from './useProcessDrawing';
import s from './Process.module.css';

export type ProcessStep = { name: string; text: string; link?: { href: string; label: string } };

export function Process({ steps }: { steps: ProcessStep[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useProcessDrawing(root, setActive);

  return (
    <section ref={root} className={`paper sheet-up ${s.section}`} aria-labelledby="how-title" data-process>
      <div className="container">
        <h2 id="how-title" className={`t-h2 ${s.heading}`}>I work in four steps.</h2>
        <div className={s.layout}>
          <div className={s.drawing} data-process-drawing data-active={active}>
            <div className={s.frame}>
              <ProcessIllustration />
              <nav className={s.index} aria-label="How I work">
                {steps.map((step, i) => (
                  <a key={step.name} href={`#process-${i + 1}`} aria-current={i === active ? 'step' : undefined} className={s.indexLink}>{step.name}</a>
                ))}
              </nav>
            </div>
          </div>
          <ol className={s.steps}>
            {steps.map((step, i) => (
              <li key={step.name} id={`process-${i + 1}`} className={s.step} data-process-step>
                <h3 className={s.name}>{step.name}</h3>
                <p className={s.text}>{step.text}</p>
                {step.link ? <Link href={step.link.href} className={s.more}>{step.link.label}<span aria-hidden="true">↗</span></Link> : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
