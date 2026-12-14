import s from './CaseNavigator.module.css';

type Section = { id: string; label: string };

export function CaseNavigator({ sections }: { sections: Section[] }) {
  if (sections.length <= 2) return null;
  return (
    <nav className="container" aria-label="Case contents">
      <ul className={s.links}>
        {sections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`}>
              {section.label}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 3.5v9m-3.5-3.5L8 12.5 11.5 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}