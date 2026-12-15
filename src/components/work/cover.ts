import type { CaseStudy } from '@/content/cases';
import { pickStill } from '@/components/sales/pick';
import type { Still } from '@/lib/media';

/** Keep the phone seen on the way in beside the desktop film. */
export function coverPhone(c: CaseStudy): Still {
  switch (c.slug) {
    case 'endorphins': return pickStill(c, 'book--phone');
    case 'techniques-combat': return pickStill(c, 'product--phone');
    case 'travel-journal':
      // The full sheet at 2.60s in travels-scroll--phone.
      return {
        src: '/objects/travel-stamps', device: 'phone', widths: [390, 720],
        w: 720, h: 1558, alt: pickStill(c, 'stamps--desktop').alt,
      };
    default: return c.plate.phone;
  }
}
