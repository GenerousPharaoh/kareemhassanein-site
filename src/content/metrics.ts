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
  reductionLabel: string;
};

export type KinetikareMonthPoint = {
  month: string;
  short: string;
  multiple: number;
  pctChange: string;
  note: string;
  milestone?: string;
};

export type EndorphinsMonthBar = {
  month: string;
  short: string;
  multiple: number;
  pctChange: string;
  phase: 'before' | 'rebuild' | 'local';
  note: string;
};

export const PHYSIOMAX_METRICS = {
  slug: 'physiomax',
  tabClient: 'PhysioMax',
  tabKind: 'Google Ads',
  eyebrow: 'PhysioMax Wellness · First six weeks of new Google Ads',
  cardStat: '2.6x return on ad spend',
  cardLinkLabel: 'Google Ads results',
  highlights: [
    { value: '2.6x', label: 'Clinic revenue per ad dollar' },
    { value: '16', label: 'New patients from ads' },
    { value: '+37.5%', label: 'First visits across the clinic' },
  ],
  // Ratios to ad spend, for visits billed or booked as of December 2.
  adReturn: {
    title: 'What the ads brought back',
    basis: 'Compared with ad spend',
    total: 2.6068,
    totalLabel: '2.6x',
    lead: 'Clinic revenue for every dollar spent on ads',
    spendLabel: 'Ad spend',
    spendValue: '1x',
    revenueLabel: 'Clinic revenue',
    billed: { label: 'Billed', ratio: 1.7254, display: '1.7x' },
    booked: { label: 'Booked for December', ratio: 0.8814, display: '0.9x' },
    covered: 'Ad spend covered',
  },
  newPatients: {
    title: 'New patients from ads',
    total: 16,
    matched: { count: 11, label: 'matched to an ad click or call' },
    stated: { count: 5, label: 'chose Google Ad on the intake form' },
  },
  firstVisits: {
    title: 'First visits vs. the six weeks before',
    rows: [
      { label: 'Whole clinic', ratio: 1.375, display: '+37.5%' },
      { label: 'Pelvic floor and discovery calls', ratio: 2, display: '2x' },
    ],
  },
  pelvicShare: {
    title: 'Lowest cost per new patient: pelvic floor',
    spend: { label: 'Share of ad spend', pct: 12 },
    patients: { label: 'Share of new patients from ads', pct: 31 },
    note: 'I then gave them more of the same daily budget.',
  },
  changesTitle: 'What I changed in the account',
  changes: [
    {
      value: '-37%',
      label: 'Cost per click',
      detail: 'October 20 to November 30, compared with July to September.',
    },
    {
      value: '-92%',
      label: 'Spend on competitor clinic names',
      detail: 'Cut from 14.0% to 1.1% of visible search spend using 164 negative keywords and exact-match local terms.',
    },
    {
      value: '0%',
      label: 'Overnight and generic sitelink waste',
      detail: 'Eliminated 12.6% unstaffed overnight spend and 14.4% zero-booking sitelink clicks within the same daily budget.',
    },
  ] satisfies MetricHighlight[],
  goalMix: {
    title: 'What Google Ads optimised for',
    before: {
      period: 'Before (Jul to Sep 2026)',
      segments: [
        { label: 'Map-direction taps', pct: 97.5, tone: 'waste' as const },
        { label: 'Calls', pct: 2.5, tone: 'secondary' as const },
      ],
      summary: '97.5% map taps · 0% online bookings tracked',
    },
    after: {
      period: 'After (Oct to Dec 2026)',
      segments: [
        { label: 'Confirmed Jane bookings', pct: 69, tone: 'primary' as const },
        { label: 'Calls (60 s+)', pct: 31, tone: 'secondary' as const },
      ],
      summary: '100% bookings and calls · 0% map taps',
    },
  },
  leaks: {
    title: 'Wasted budget cut within the same daily spend',
    scaleMax: 15,
    ticks: ['0%', '5%', '10%', '15%'],
    items: [
      {
        label: 'Generic cross-service sitelinks',
        basis: 'Share of total ad spend',
        before: 14.4,
        after: 0,
        reductionLabel: 'Cut to 0%',
      },
      {
        label: 'Competitor clinic searches',
        basis: 'Share of visible search spend',
        before: 14.0,
        after: 1.1,
        reductionLabel: '-92%',
      },
      {
        label: 'Unstaffed overnight hours (12 a.m. to 6 a.m.)',
        basis: 'Share of total ad spend',
        before: 12.6,
        after: 0,
        reductionLabel: 'Cut to 0%',
      },
      {
        label: 'Out-of-area town keywords with no bookings',
        basis: 'Share of visible search spend',
        before: 9.5,
        after: 0,
        reductionLabel: 'Cut to 0%',
      },
    ] satisfies LeakComparison[],
  },
  homeFootnote: 'Google Ads and Jane · Oct 20 to Nov 30, 2026',
  footnote:
    'Results cover October 20 to November 30, 2026, from Google Ads matched to Jane on December 2. Revenue is before tax and includes visits already booked for December. Account changes are percentages of conversions and campaign spend from July to December 2026.',
} as const;

export const KINETIKARE_METRICS = {
  slug: 'kinetikare',
  tabClient: 'KinetiKare',
  tabKind: 'Search growth',
  eyebrow: 'KinetiKare Physiotherapy · Search Console and page speed',
  cardStat: '56x organic search clicks',
  cardLinkLabel: 'Search growth',
  highlights: [
    {
      value: '56x',
      label: 'Monthly organic search clicks',
      detail: 'November 2026 compared with Q1 2026 (+5,510% in Search Console), reaching an 87x daily pace in early December.',
    },
    {
      value: '+464%',
      label: 'Canadian organic search clicks',
      detail: 'November 2026 compared with the January to September monthly average, growing after paid search ads paused.',
    },
    {
      value: '-68%',
      label: 'Mobile load time',
      detail: 'Largest Contentful Paint in mobile tests, down from 2.2 s to 0.7 s.',
    },
  ] satisfies MetricHighlight[],
  curve: {
    title: 'Organic Google search clicks across 2026 (vs Q1 baseline)',
    defaultReadout: 'Nov: 56x (+5,510%) · Dec* pace: 87x',
    max: 90,
    ticks: ['90x', '60x', '30x', '1x'],
    points: [
      { month: 'Jan 2026', short: 'Jan', multiple: 0.8, pctChange: 'Q1 baseline', note: 'Before the rebuild' },
      { month: 'Feb 2026', short: 'Feb', multiple: 1.2, pctChange: 'Q1 baseline', note: 'Before the rebuild' },
      { month: 'Mar 2026', short: 'Mar', multiple: 1.0, pctChange: 'Q1 baseline', note: 'Before the rebuild' },
      { month: 'Apr 2026', short: 'Apr', multiple: 1.5, pctChange: '+47%', note: 'Condition library updates' },
      { month: 'May 2026', short: 'May', multiple: 1.9, pctChange: '+86%', note: 'Condition library updates' },
      { month: 'Jun 2026', short: 'Jun', multiple: 2.7, pctChange: '+169%', note: 'Early condition search impressions' },
      { month: 'Jul 2026', short: 'Jul', multiple: 3.1, pctChange: '+214%', note: 'Condition comparison pages' },
      { month: 'Aug 2026', short: 'Aug', multiple: 3.8, pctChange: '+282%', note: 'Before the September rebuild' },
      {
        month: 'Sep 2026',
        short: 'Sep',
        multiple: 6.6,
        pctChange: '+559%',
        note: 'Server-rendered directory and internal links',
        milestone: 'Internal links fixed',
      },
      {
        month: 'Oct 2026',
        short: 'Oct',
        multiple: 12.2,
        pctChange: '+1,119%',
        note: 'Imaging-report guides launched',
        milestone: 'Imaging-report guides added',
      },
      {
        month: 'Nov 2026',
        short: 'Nov',
        multiple: 56.1,
        pctChange: '+5,509%',
        note: 'First full month after the rebuild',
      },
      {
        month: 'Dec* 2026',
        short: 'Dec*',
        multiple: 86.9,
        pctChange: '+8,586% pace',
        note: 'Early December daily click pace (1 to 13 Dec)',
      },
    ] satisfies KinetikareMonthPoint[],
  },
  canadaAndFoundation: {
    canadaTitle: 'Canadian organic search growth (vs Jan to Sep average)',
    canadaBars: [
      { label: 'Jan to Sep average', ratio: 1.0, display: '1.0x baseline', active: false },
      { label: 'October 2026', ratio: 2.28, display: '2.3x (+128%)', active: false },
      { label: 'November 2026', ratio: 5.64, display: '5.6x (+464%)', active: true },
      { label: 'December* daily pace', ratio: 7.59, display: '7.6x (+659%)', active: true },
    ],
    foundationTitle: 'Mobile speed',
    lcpBefore: 2.2,
    lcpAfter: 0.7,
    lcpDropPct: 68,
  },
  footnote:
    'Google Search Console data from January to December 2026 (daily average clicks per month compared with Q1 2026; *December covers 1 to 13 December), and mobile Largest Contentful Paint tests.',
} as const;

export const ENDORPHINS_METRICS = {
  slug: 'endorphins',
  tabClient: 'Endorphins',
  tabKind: 'Local search',
  eyebrow: 'Endorphins Health and Wellness Centre · Search Console and Business Profile',
  cardStat: '+268% monthly search clicks',
  cardLinkLabel: 'Search results',
  highlights: [
    {
      value: '+268%',
      label: 'Monthly Google search clicks',
      detail: 'November 2026 (3.7x) compared with the six-month average on the previous site.',
    },
    {
      value: '+93%',
      label: 'Monthly search impressions',
      detail: 'November 2026 compared with November 2025 after aligning the Google Business Profile and page titles.',
    },
    {
      value: '+402%',
      label: 'Search clicks year over year',
      detail: 'November 2026 compared with November 2025, on the previous site.',
    },
  ] satisfies MetricHighlight[],
  series: {
    title: 'Monthly Google search clicks vs previous site average (1x)',
    defaultReadout: 'Nov 2026: 3.7x (+268% vs old site)',
    max: 4.0,
    baseline: 1.0,
    ticks: ['4x', '3x', '2x', '1x', '0'],
    bars: [
      { month: 'Oct 2025', short: "Oct '25", multiple: 1.18, pctChange: '+18%', phase: 'before', note: 'Previous clinic website' },
      { month: 'Nov 2025', short: "Nov '25", multiple: 0.73, pctChange: '-27%', phase: 'before', note: 'Previous clinic website' },
      { month: 'Dec 2025', short: "Dec '25", multiple: 1.03, pctChange: '+3%', phase: 'before', note: 'Previous clinic website' },
      { month: 'Jan 2026', short: "Jan '26", multiple: 0.80, pctChange: '-20%', phase: 'before', note: 'Previous clinic website' },
      { month: 'Feb 2026', short: "Feb '26", multiple: 1.12, pctChange: '+12%', phase: 'before', note: 'Previous clinic website' },
      { month: 'Mar 2026', short: "Mar '26", multiple: 1.13, pctChange: '+13%', phase: 'before', note: 'Previous clinic website (1.0x 6-mo avg)' },
      { month: 'Apr 2026', short: "Apr '26", multiple: 1.75, pctChange: '+75%', phase: 'rebuild', note: 'Rebuilt website launched' },
      { month: 'May 2026', short: "May '26", multiple: 2.28, pctChange: '+128%', phase: 'rebuild', note: 'Service and practitioner pages' },
      { month: 'Jun 2026', short: "Jun '26", multiple: 1.68, pctChange: '+68%', phase: 'rebuild', note: 'Rebuilt clinic website' },
      { month: 'Jul 2026', short: "Jul '26", multiple: 1.87, pctChange: '+87%', phase: 'rebuild', note: 'Rebuilt clinic website' },
      { month: 'Aug 2026', short: "Aug '26", multiple: 2.13, pctChange: '+113%', phase: 'rebuild', note: 'Rebuilt clinic website' },
      { month: 'Sep 2026', short: "Sep '26", multiple: 1.77, pctChange: '+77%', phase: 'rebuild', note: 'Online booking expanded in Jane' },
      { month: 'Oct 2026', short: "Oct '26", multiple: 3.18, pctChange: '+218%', phase: 'local', note: 'Google Business Profile categories & links aligned' },
      { month: 'Nov 2026', short: "Nov '26", multiple: 3.68, pctChange: '+268%', phase: 'local', note: 'Burlington practitioner titles & local SEO' },
    ] satisfies EndorphinsMonthBar[],
    phases: [
      { label: 'Previous site', stat: '1.0x avg', phase: 'before' as const },
      { label: 'Rebuilt site', stat: '1.9x avg (+91%)', phase: 'rebuild' as const },
      { label: 'Profile & local SEO', stat: '3.7x in Nov (+268%)', phase: 'local' as const },
    ],
  },
  footnote:
    'Google Search Console data across 14 complete months (October 2025 to November 2026), compared with the October 2025 to March 2026 monthly average (1.0x).',
} as const;

export const TECHNIQUES_METRICS = {
  slug: 'techniques-combat',
  cardStat: '96% faster mobile load',
  cardLinkLabel: 'Mobile speed',
  speed: {
    title: 'Homepage Largest Contentful Paint on mobile',
    maxSeconds: 16,
    targetSeconds: 2.5,
    targetLabel: '2.5 s good threshold',
    beforeSeconds: 15.3,
    beforeLabel: 'Previous theme slideshow',
    afterSeconds: 0.64,
    afterLabel: 'Updated homepage',
    dropLabel: '96% faster (24x)',
    rulerTicks: [
      { sec: 0, label: '0 s' },
      { sec: 2.5, label: '2.5 s target', accent: true },
      { sec: 8, label: '8 s' },
      { sec: 16, label: '16 s' },
    ],
  },
  footnote:
    'Mobile lab tests before and after replacing the blocking homepage slideshow and removing duplicate tag manager loads.',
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
