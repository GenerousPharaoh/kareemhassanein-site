import type { Study } from './studio';

// Same phases as the exported fallback images in scripts/objects/hero/posters.mjs.
export const poses: Record<Study, number> = {
  kinetikare: .058, folio: .84, endorphins: .63, 'travel-journal': .88, 'tax-relief-counsel': .64,
};

// These two entries on /work use the homepage model for their transition.
export function indexStudy(slug: string) {
  return slug === 'folio' || slug === 'tax-relief-counsel' ? slug : null;
}
