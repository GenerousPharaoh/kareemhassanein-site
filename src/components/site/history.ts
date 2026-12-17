// Scroll positions for each history entry. The site restores them itself ("manual"), so that
// Back and Forward can show the page being left in the outgoing picture and the page being
// returned to at its own position in the incoming one. The browser would otherwise restore the
// position, and React would commit the returning page, before the transition can take its
// first picture.

const KEY = '__khEntry';
const STORE = 'kh-scroll:';
const memory = new Map<string, number>();
let current = '';

const fresh = () => Math.random().toString(36).slice(2, 9) + (Date.now() % 1e6).toString(36);

export const entryOf = (state: unknown) => (state && typeof state === 'object' ? (state as Record<string, unknown>)[KEY] : undefined) as string | undefined;

/** The entry on screen now; gives the first entry of a visit its key. */
export function ensureEntry() {
  let key = entryOf(window.history.state);
  if (!key) {
    key = fresh();
    window.history.replaceState({ ...window.history.state, [KEY]: key }, '');
  }
  current = key;
  return key;
}

/** A route push has just added an entry; give it a key of its own (Next copies the old state). */
export function stampEntry(extra: Record<string, unknown> = {}) {
  current = fresh();
  window.history.replaceState({ ...window.history.state, ...extra, [KEY]: current }, '');
}

/** A section link on the same page: a new entry with its own key. */
export function pushSection(hash: string) {
  current = fresh();
  window.history.pushState({ ...window.history.state, [KEY]: current }, '', hash);
}

/** Record where the visitor is on the entry being left. */
export function remember(y = window.scrollY, key = current) {
  if (!key) return;
  memory.set(key, Math.round(y));
  try { sessionStorage.setItem(STORE + key, String(Math.round(y))); } catch { /* private mode */ }
}

/** A traversal has arrived at another entry. */
export function arriveAt(state: unknown) {
  const key = entryOf(state);
  current = key ?? '';
  if (!key) return undefined;
  const saved = memory.get(key);
  if (saved !== undefined) return saved;
  try {
    const stored = sessionStorage.getItem(STORE + key);
    return stored === null ? undefined : Number(stored);
  } catch {
    return undefined;
  }
}

export const STORE_PREFIX = STORE;
export const ENTRY_KEY = KEY;
