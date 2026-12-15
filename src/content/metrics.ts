export type MetricHighlight = {
  value: string;
  label: string;
  detail: string;
};

export type LeakComparison = {
  label: string;
  basis: string;
  before: number;
  after: number;
};

export type MonthlyPoint = {
  month: string;
  short: string;
  value: number;
  milestone?: string;
};

export const PHYSIOMAX_METRICS = {
  slug: 'physiomax',
  tabLabel: 'PhysioMax · Google Ads',
  eyebrow: 'PhysioMax Wellness · Google Ads and Jane tracking',
  headline: 'Ad conversions moved from map taps to bookings and calls.',
  summary:
    'Before the rebuild, 97.5% of the conversions Google Ads optimised for were taps on map directions. I connected Jane booking tracking, paused unstaffed overnight hours and blocked competitor and out-of-area searches within the same daily budget.',
  cardStat: '100% booking and call goals',
  cardLinkLabel: 'Google Ads results',
  highlights: [
    {
      value: '100%',
      label: 'Ad goals tied to bookings and calls',
      detail: 'Replaced map-direction taps (97.5% of earlier conversions) with Jane online bookings and 60-second phone calls.',
    },
    {
      value: '-92%',
      label: 'Spend on competitor clinic names',
      detail: 'Cut from 14.0% to 1.1% of visible search spend using 164 negative keywords and exact-match local terms.',
    },
    {
      value: '0%',
      label: 'Overnight and generic sitelink waste',
      detail: 'Removed 12.6% midnight-to-6-a.m. spend and 14.4% zero-booking sitelink clicks while keeping the daily budget unchanged.',
    },
  ] satisfies MetricHighlight[],
  goalMix: {
    title: 'Primary conversions counted in Google Ads',
    before: {
      period: 'Before rebuild (July to September 2026)',
      segments: [
        { label: 'Map-direction taps', pct: 97.5, tone: 'waste' as const },
        { label: 'Ad calls', pct: 2.5, tone: 'secondary' as const },
      ],
      note: '0% online bookings tracked',
    },
    after: {
      period: 'After tracking setup (October to December 2026)',
      segments: [
        { label: 'Jane online bookings', pct: 72, tone: 'primary' as const },
        { label: 'Phone calls (60 s or longer)', pct: 28, tone: 'secondary' as const },
      ],
      note: '0% map-direction taps in primary bidding',
    },
  },
  leaks: {
    title: 'Wasted spend cut within the same daily budget',
    scaleMax: 16,
    items: [
      {
        label: 'Generic cross-service sitelinks',
        basis: 'Share of total spend',
        before: 14.4,
        after: 0,
      },
      {
        label: 'Competitor clinic searches',
        basis: 'Share of visible search spend',
        before: 14.0,
        after: 1.1,
      },
      {
        label: 'Unstaffed overnight hours (12 a.m. to 6 a.m.)',
        basis: 'Share of total spend',
        before: 12.6,
        after: 0,
      },
      {
        label: 'Out-of-area town keywords with no bookings',
        basis: 'Share of visible search spend',
        before: 9.5,
        after: 0,
      },
    ] satisfies LeakComparison[],
  },
  footnote:
    'Google Ads data, July to December 2026, shown as shares of reported conversions and campaign spend.',
} as const;

export const KINETIKARE_METRICS = {
  slug: 'kinetikare',
  tabLabel: 'KinetiKare · Search growth',
  eyebrow: 'KinetiKare Physiotherapy · Search Console and page speed',
  headline: '56x monthly organic search clicks after indexing fixes and new condition guides.',
  summary:
    'Rebuilding the condition directory and internal links raised Google index coverage from 55% to 99%. New imaging-report and condition comparison guides then lifted search visits across the autumn.',
  cardStat: '56x organic search clicks',
  cardLinkLabel: 'Search growth',
  highlights: [
    {
      value: '56x',
      label: 'Monthly organic search clicks',
      detail: 'November 2026 compared with Q1 2026 in Google Search Console, reaching an 87x daily rate in early December.',
    },
    {
      value: '+464%',
      label: 'Canadian organic search clicks',
      detail: 'November 2026 compared with the January to September monthly average, after paid search ads were paused.',
    },
    {
      value: '55% to 99%',
      label: 'Sitemap pages indexed in Google',
      detail: 'Alongside a 68% faster mobile load time (2.2 s down to 0.7 s Largest Contentful Paint).',
    },
  ] satisfies MetricHighlight[],
  curve: {
    title: 'Daily organic search clicks, indexed to Q1 2026 average (1x)',
    max: 90,
    ticks: [0, 30, 60, 90],
    points: [
      { month: 'January 2026', short: 'Jan', value: 0.8 },
      { month: 'February 2026', short: 'Feb', value: 1.2 },
      { month: 'March 2026', short: 'Mar', value: 1.0 },
      { month: 'April 2026', short: 'Apr', value: 1.5 },
      { month: 'May 2026', short: 'May', value: 1.9 },
      { month: 'June 2026', short: 'Jun', value: 2.7 },
      { month: 'July 2026', short: 'Jul', value: 3.1 },
      { month: 'August 2026', short: 'Aug', value: 3.8 },
      { month: 'September 2026', short: 'Sep', value: 6.6, milestone: 'Indexing and internal links' },
      { month: 'October 2026', short: 'Oct', value: 12.2, milestone: 'Imaging-report guides' },
      { month: 'November 2026', short: 'Nov', value: 56.1 },
      { month: 'December 2026 (1 to 13 Dec)', short: 'Dec*', value: 86.9 },
    ] satisfies MonthlyPoint[],
  },
  canadaAndFoundation: {
    canadaTitle: 'Canadian organic search clicks (Jan to Sep average = 100)',
    canadaBars: [
      { label: 'Jan to Sep avg', value: 100, display: '100', active: false },
      { label: 'Oct 2026', value: 228, display: '228 (+128%)', active: false },
      { label: 'Nov 2026', value: 564, display: '564 (+464%)', active: true },
      { label: 'Dec* daily rate', value: 759, display: '759 (+659%)', active: true },
    ],
    foundationTitle: 'Indexing and mobile speed',
    indexBefore: 55,
    indexAfter: 99,
    lcpBefore: 2.2,
    lcpAfter: 0.7,
    lcpDropPct: 68,
  },
  footnote:
    'Google Search Console data, January to December 2026 (daily average clicks per month indexed to Q1 2026; *December covers 1 to 13 December), and mobile Largest Contentful Paint tests.',
} as const;

export const ENDORPHINS_METRICS = {
  slug: 'endorphins',
  tabLabel: 'Endorphins · Local search',
  eyebrow: 'Endorphins Health and Wellness Centre · Search Console and Business Profile',
  headline: '+268% monthly Google search clicks after the rebuild and Business Profile updates.',
  summary:
    'Rebuilding the clinic site around bookable services and practitioners nearly doubled search clicks from April onward. Updating Google Business Profile categories, structured data and Burlington page titles lifted clicks again in October and November.',
  cardStat: '+268% monthly search clicks',
  cardLinkLabel: 'Search results',
  highlights: [
    {
      value: '+268%',
      label: 'Monthly Google search clicks',
      detail: 'November 2026 compared with the six-month average on the previous site (+402% compared with November 2025).',
    },
    {
      value: '+93%',
      label: 'Monthly search impressions',
      detail: 'November 2026 compared with November 2025 in Google Search Console.',
    },
    {
      value: '100%',
      label: 'Public clinic pages indexed',
      detail: 'Every public service and practitioner page indexed, with cross-domain Jane booking tracking.',
    },
  ] satisfies MetricHighlight[],
  series: {
    title: 'Monthly Google search clicks, indexed to previous site average (100)',
    max: 400,
    baseline: 100,
    bars: [
      { short: "Oct '25", value: 118, phase: 'before' as const },
      { short: "Nov '25", value: 73, phase: 'before' as const },
      { short: "Dec '25", value: 103, phase: 'before' as const },
      { short: "Jan '26", value: 80, phase: 'before' as const },
      { short: "Feb '26", value: 112, phase: 'before' as const },
      { short: "Mar '26", value: 113, phase: 'before' as const },
      { short: "Apr '26", value: 175, phase: 'rebuild' as const },
      { short: "May '26", value: 228, phase: 'rebuild' as const },
      { short: "Jun '26", value: 168, phase: 'rebuild' as const },
      { short: "Jul '26", value: 187, phase: 'rebuild' as const },
      { short: "Aug '26", value: 213, phase: 'rebuild' as const },
      { short: "Sep '26", value: 177, phase: 'rebuild' as const },
      { short: "Oct '26", value: 318, phase: 'local' as const },
      { short: "Nov '26", value: 368, phase: 'local' as const },
    ],
    phases: [
      { label: 'Previous site (avg 100)', span: 6, phase: 'before' as const },
      { label: 'Rebuilt site (avg 191)', span: 6, phase: 'rebuild' as const },
      { label: 'Business Profile and titles (368 in Nov)', span: 2, phase: 'local' as const },
    ],
  },
  footnote:
    'Google Search Console data across 14 complete months (October 2025 to November 2026), indexed to the October 2025 to March 2026 monthly average.',
} as const;

export const TECHNIQUES_METRICS = {
  slug: 'techniques-combat',
  cardStat: '96% faster mobile load',
  cardLinkLabel: 'Mobile speed',
  speed: {
    title: 'Homepage Largest Contentful Paint on mobile',
    maxSeconds: 16,
    targetSeconds: 2.5,
    targetLabel: '2.5 s mobile target',
    beforeSeconds: 15.3,
    beforeLabel: 'Previous theme slideshow',
    afterSeconds: 0.64,
    afterLabel: 'Updated homepage',
    dropLabel: '96% faster',
  },
  footnote:
    'Mobile lab tests before and after replacing the homepage slideshow and removing duplicate tag manager loads.',
} as const;

export function hasCaseMetrics(slug: string): boolean {
  return slug === 'physiomax' || slug === 'kinetikare' || slug === 'endorphins' || slug === 'techniques-combat';
}

export function caseCardMetric(slug: string): { stat: string; label: string } | null {
  switch (slug) {
    case 'physiomax':
      return { stat: PHYSIOMAX_METRICS.cardStat, label: PHYSIOMAX_METRICS.cardLinkLabel };
    case 'kinetikare':
      return { stat: KINETIKARE_METRICS.cardStat, label: KINETIKARE_METRICS.cardLinkLabel };
    case 'endorphins':
      return { stat: ENDORPHINS_METRICS.cardStat, label: ENDORPHINS_METRICS.cardLinkLabel };
    case 'techniques-combat':
      return { stat: TECHNIQUES_METRICS.cardStat, label: TECHNIQUES_METRICS.cardLinkLabel };
    default:
      return null;
  }
}
