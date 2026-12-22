'use client';

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode, type RefObject } from 'react';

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

// Keep the browser's own responsive selection. A focused or hovered option
// can start its full image before a click, even while CSS has it hidden.
function prepareOption(target: EventTarget) {
  if (!(target instanceof Element)) return;
  const input = target.closest('label')?.querySelector('input[aria-controls]');
  const ids = input?.getAttribute('aria-controls')?.split(' ');
  ids?.forEach(id => document.getElementById(id)?.querySelectorAll('img').forEach(image => {
    if (image.loading === 'lazy') image.loading = 'eager';
  }));
}

function useScreenPreviews(field: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const group = field.current!;
    const images = group.querySelectorAll('picture img, img[src*="/identity/journal/"]');
    if (!images.length) return;
    // The opening doesn't need the lower sections' images. Once a group
    // comes into view, fetch all their small first frames in one request.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import('@/content/screen-previews.json').then(({ default: previews }) => {
        if (!group.isConnected) return;
        const paths: Record<string, string> = previews;
        for (const image of images) {
          if (!(image instanceof HTMLImageElement)) continue;
          const key = new URL(image.src).pathname.replace(/(?:-\d+)?\.webp$/, '');
          if (paths[key]) image.style.background = `url(${paths[key]}) center / 100% 100% no-repeat`;
        }
      }).catch(() => { /* Native lazy images still work without the previews. */ });
    }, { rootMargin: '200px 0px' });
    observer.observe(group);
    return () => observer.disconnect();
  }, [field]);
}

export function PreviewList({ className, children }: { className: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  useScreenPreviews(list);
  return <ul ref={list} className={className}>{children}</ul>;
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

  useScreenPreviews(field);

  return (
    <fieldset ref={field} className={className}
      onFocus={event => prepareOption(event.target)}
      onPointerOver={event => {
        const target = event.target;
        requestAnimationFrame(() => {
          if (!document.documentElement.hasAttribute('data-scrolling')) prepareOption(target);
        });
      }}
      onChange={(event) => {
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
