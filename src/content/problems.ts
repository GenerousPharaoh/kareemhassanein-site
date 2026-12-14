// The problems owners bring, in their words, and where each one starts on the price list. The
// include lines are named by how they start in offers.ts, so the wording there stays the one source.
import type { Offer } from './offers';

export type Problem = {
  id: string;
  /** The problem as an owner says it. */
  say: string;
  offer?: Offer['id'];
  /** The line from that offer's includes that answers it, by its opening words. */
  include?: string;
  /** What happened when I found the same thing, from the cases. */
  note: string;
  cases: string[];
};

export const PROBLEMS: Problem[] = [
  {
    id: 'unsure',
    say: 'Something is off and I cannot tell where.',
    note: 'Send me your website address when you book. We’ll look at it together.',
    cases: [],
  },
  {
    id: 'book',
    say: 'The Book button goes nowhere, or only some of us can be booked.',
    offer: 'fixes',
    include: 'Booking or intake that goes straight',
    note: 'At PhysioMax the Book Appointment button linked to nothing. Now all 11 practitioners can be booked directly.',
    cases: ['physiomax', 'endorphins'],
  },
  {
    id: 'ads',
    say: 'Google Ads reports conversions, but the phone is quiet.',
    offer: 'fixes',
    include: 'Google Ads conversions that count',
    note: 'At Tax Relief Counsel and my own practice, the ad accounts counted button clicks as conversions.',
    cases: ['tax-relief-counsel', 'kinetikare'],
  },
  {
    id: 'source',
    say: 'I cannot tell which bookings came from the site.',
    offer: 'fixes',
    include: 'Online bookings or leads counted',
    note: 'PhysioMax’s bookings had never reached Analytics. The gap was inside the booking system’s own settings, not the website.',
    cases: ['physiomax', 'endorphins'],
  },
  {
    id: 'profile',
    say: 'Our Google profile is out of date.',
    offer: 'fixes',
    include: 'A Google Business Profile overhaul',
    note: 'Endorphins’ profile was rebuilt with categories that do not compete with the clinic’s own physiotherapist listing.',
    cases: ['endorphins'],
  },
  {
    id: 'slow',
    say: 'The site is slow on phones.',
    offer: 'fixes',
    include: 'A phone speed fix',
    note: 'In mobile lab tests, the largest element on the Techniques Combat homepage appeared after 0.64 seconds, down from 15.3 seconds. At KinetiKare it went from 2.2 seconds to 0.7.',
    cases: ['techniques-combat', 'kinetikare'],
  },
  {
    id: 'wording',
    say: 'Our wording might not pass our regulator.',
    offer: 'fixes',
    include: 'A wording pass',
    note: 'Endorphins had wording a college would flag. It was rewritten to the standard, and the colleges are named in text rather than shown as logos.',
    cases: ['endorphins', 'kinetikare'],
  },
  {
    id: 'pages',
    say: 'The service pages are out of date.',
    offer: 'sprint',
    include: 'Service pages rebuilt',
    note: 'KinetiKare’s sixty condition pages were rebuilt in the order a patient needs them, every citation checked against its source.',
    cases: ['kinetikare', 'tax-relief-counsel'],
  },
  {
    id: 'advertise',
    say: 'We are about to start advertising.',
    offer: 'monthly',
    include: 'Grow with ads',
    note: 'Endorphins got ad pages that show the next real openings, and a budget model before a dollar was spent.',
    cases: ['endorphins'],
  },
  {
    id: 'new',
    say: 'We need a new website.',
    offer: 'website',
    note: 'For Tax Relief Counsel, I checked the firm’s existing page addresses against the new site before launch.',
    cases: ['tax-relief-counsel', 'endorphins'],
  },
  {
    id: 'run',
    say: 'We want someone to look after all of it.',
    offer: 'monthly',
    include: 'Grow:',
    note: 'PhysioMax’s owner receives an automated booking report every two weeks.',
    cases: ['physiomax'],
  },
];
