import type { CaseStudy } from '@/content/cases';
import { SERVICE_AREAS, type ServiceId } from '@/content/workFilters';
import { pickLine, pickStill } from '@/components/sales/pick';

// Show the relevant part of the project when the capture exists. For work outside
// the public site, such as an ad account, keep the site's main previews.
type Example = [scope: string, desktop?: string, phone?: string];
const examples: Record<string, Partial<Record<ServiceId, Example>>> = {
  'tax-relief-counsel': {
    websites: ['Practice-area pages', 'practice', 'audits-top'],
    'search-and-ads': ['Google Ads conversion review'],
    'interactive-tools': ['Interactive tax tools', 'decoder', 'decoder'],
    'enquiries-and-booking': ['Consultation intake', 'consult', 'consult'],
  },
  endorphins: {
    websites: ['Service and practitioner pages', 'profile', 'profile'],
    'search-and-ads': ['Three ad landing pages', 'lp-physio', 'lp-physio'],
    'enquiries-and-booking': ['Cross-domain booking analytics', 'book', 'book'],
  },
  physiomax: {
    websites: ['Service, practitioner', 'care', 'service'],
    'interactive-tools': ['A body chart', 'treat', 'treat'],
    'search-and-ads': ['Google Ads'],
    'enquiries-and-booking': ['Jane booking links', 'home-hero', 'service'],
  },
  kinetikare: {
    websites: ['Condition guides', 'atlas', 'atlas'],
    'interactive-tools': ['An interactive symptom pattern check', 'pattern-result', 'condition'],
    'search-and-ads': ['Google Ads'],
    'enquiries-and-booking': ['Online booking links'],
  },
  folio: { 'interactive-tools': ['Pay comparisons', 'comparison', 'role'] },
  'travel-journal': { websites: ['Editorial page design', 'stamps', 'travels-top'] },
  'techniques-combat': {
    websites: ['Product page updates', 'product', 'product'],
    'search-and-ads': ['Ad tracking review'],
    'enquiries-and-booking': ['Ad tracking review'],
  },
  wedding: {
    websites: ['Wedding details', 'lima', 'began'],
    'enquiries-and-booking': ['RSVP form', 'lima', 'rsvp'],
  },
};

// A case links back to the same services that show it in the filtered index.
export function relatedServices(c: CaseStudy) {
  return SERVICE_AREAS.filter(({ id }) => examples[c.slug][id]);
}

export function areaExamples(c: CaseStudy) {
  return Object.entries(examples[c.slug]).map(([id, [scope, desktop, phone]]) => ({
    id,
    line: pickLine(c.shipped, scope),
    screens: desktop && phone ? {
      desktop: pickStill(c, desktop + '--desktop'),
      phone: pickStill(c, phone + '--phone'),
    } : null,
  }));
}
