import type { CaseStudy } from '@/content/cases';
import { stillUrl } from '@/components/media/Picture';
import { pickLine, pickStill } from '@/components/sales/pick';
import type { Still } from '@/lib/media';
import type { ZoomItem } from './GalleryViewer';

// Each pair shows one part of the work. The app and wedding pair complementary
// screens. The other projects show the same feature at two sizes.
const features: Record<string, [scope: string, desktop: string, phone: string]> = {
  'techniques-combat': ['Product page updates', 'product', 'product'],
  folio: ['Pay comparisons', 'comparison', 'role'],
  'tax-relief-counsel': ['Interactive tax tools', 'decoder', 'decoder'],
  endorphins: ['Three ad landing pages', 'lp-physio', 'lp-physio'],
  kinetikare: ['Condition guides', 'atlas', 'atlas'],
  // The body chart plays beside the scope above, so the gallery leads with the pages around it.
  physiomax: ['Service, practitioner', 'care', 'service'],
  'travel-journal': ['Travel pages', 'stamps', 'travels-top'],
  wedding: ['Wedding details', 'lima', 'rsvp'],
};

export function projectScreens(c: CaseStudy) {
  const [scope, desktop, phone] = features[c.slug];
  return {
    title: pickLine(c.shipped, scope),
    desktop: pickStill(c, desktop + '--desktop'),
    phone: pickStill(c, phone + '--phone'),
  };
}

export function screenNote(c: CaseStudy, media: { src: string }) {
  return c.mediaNotes?.[media.src.replace('/work-media/', '')];
}

export function zoomItem(media: Still, caption?: string): ZoomItem {
  const { src, widths, alt, w, h } = media;
  return {
    key: src, src: stillUrl(src, widths[widths.length - 1]),
    thumbnail: stillUrl(src, widths[0], 'avif'), alt, caption, width: w, height: h,
  };
}
