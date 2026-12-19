'use client';

import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';

const KEY = '__khChoices';
const CHANGE = 'kh-choice-change';

function subscribe(refresh: () => void) {
  window.addEventListener('popstate', refresh);
  window.addEventListener(CHANGE, refresh);
  return () => {
    window.removeEventListener('popstate', refresh);
    window.removeEventListener(CHANGE, refresh);
  };
}

const initial = () => undefined;

/** Remember the selected example on this visit. Changing it adds no Back steps. */
export function usePageChoice(group: string) {
  const choice: string | undefined = useSyncExternalStore(subscribe,
    () => window.history.state?.[KEY]?.[group], initial);

  function choose(id: string) {
    const state = window.history.state;
    window.history.replaceState({ ...state, [KEY]: { ...state?.[KEY], [group]: id } }, '');
    window.dispatchEvent(new Event(CHANGE));
  }

  return [choice, choose] as const;
}

/** The radios and the CSS that reveals their examples also work without JavaScript. */
export function ChoiceGroup({ name, className, children }: {
  name: string;
  className: string;
  children: ReactNode;
}) {
  const field = useRef<HTMLFieldSetElement>(null);
  const [choice, choose] = usePageChoice(name);

  useLayoutEffect(() => {
    if (!field.current || !choice) return;
    for (const el of field.current.elements) {
      if (el instanceof HTMLInputElement && el.name === name && el.value === choice) {
        el.checked = true;
        break;
      }
    }
  }, [name, choice]);

  return (
    <fieldset ref={field} className={className} onChange={(event) => {
      const input = event.target;
      if (input instanceof HTMLInputElement && input.name === name) {
        event.currentTarget.dataset.switched = '';
        choose(input.value);
      }
    }}>
      {children}
    </fieldset>
  );
}
