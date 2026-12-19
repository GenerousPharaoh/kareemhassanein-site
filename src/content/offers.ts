// Public prices for projects and ongoing work.
export type Offer = {
  id: 'fixes' | 'sprint' | 'website' | 'monthly';
  label: string;
  name: string;
  price: string;
  priceNote?: string;
  summary: string;
  includes: string[];
  terms: string;
};

export const OFFERS: Offer[] = [
  {
    id: 'fixes',
    label: 'A known problem',
    name: 'One-off fixes',
    price: 'from $1,000',
    summary: 'One clear problem, fixed and checked.',
    includes: [
      'Online bookings or leads counted in Google Ads and Analytics where your systems support it',
      'Google Ads conversions that count completed bookings or signed clients',
      'A Google Business Profile overhaul',
      'Booking or intake that goes straight to each person or service',
      'An ad landing page, with live openings where the booking system allows',
      'A phone speed fix',
    ],
    terms: 'Paid up front. One to two weeks. What can be counted depends on your booking system.',
  },
  {
    id: 'sprint',
    label: 'One focused project',
    name: 'Two-week sprint',
    price: 'from $5,000',
    summary: 'Two weeks on one project, such as a store redesign or a set of landing pages.',
    includes: ['Service pages rebuilt', 'An ad account restructured', 'A set of landing pages', 'A store redesign', 'An incident, traced and closed'],
    terms: 'Half to start, half on delivery.',
  },
  {
    id: 'website',
    label: 'Website project',
    name: 'New website',
    price: 'from $10,000',
    priceNote: 'Several locations and larger teams are quoted.',
    summary: 'I design and build the site, connect booking or intake, set up tracking and prepare your Google Business Profile and search information.',
    includes: [
      'Two or three rendered design directions to choose from',
      'Booking or intake built in and tested',
      'Tracking that counts bookings or signed clients',
      'Redirects checked so links to your old pages still take people to the right place',
      'Launch checks for the website, booking process and tracking',
    ],
    terms: 'Half to start, a quarter at preview, a quarter at launch.',
  },
  {
    id: 'monthly',
    label: 'Ongoing',
    name: 'Monthly plans',
    price: 'from $1,000 a month',
    summary: 'I manage your website, search presence or Google Ads and report where enquiries and bookings come from.',
    includes: [
      'Grow: Google profile, search, the site and booking path, a monthly report of real bookings or signed clients by source, and improvements every month',
      'Grow with ads: everything in Grow, plus Google Ads management',
      'Ads only: once bookings or leads are counted properly',
      'Several locations or a large team: quoted',
    ],
    terms: 'Billed monthly in advance, three-month minimum, reviewed every six months against the bookings report. Ad spend is paid by you, directly to Google.',
  },
];

export const PRICE_NOTE = 'Prices are in Canadian dollars; US clients pay the same figures in US dollars. They are set for one location and a small team, and larger businesses are quoted.';
