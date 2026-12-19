import { film, journal } from './exhibits';
import { STORE_INTRO, STORE_SCOPE } from './site';
import { baStill, loop, still, type Loop, type Still } from '@/lib/media';

export type Palette = {
  /** Band background */ ground: string;
  /** Text on the band */ ink: string;
  muted: string;
  rule: string;
  /** Small highlights on the band */ accent: string;
};

export type Measured = { fact: string; how?: string };
export type Pair = { before: Still; after: Still; label: string };

export type CaseStudy = {
  slug: string;
  name: string;
  searchTitle: string;
  short: string;
  group: 'practices' | 'beyond';
  kind: 'law' | 'clinic' | 'own-practice' | 'store' | 'brand' | 'event' | 'app';
  kindLabel: string;
  /** Sector pages that show this case. */
  sectors: Array<'firms' | 'clinics' | 'stores'>;
  services: string[];
  domain: string;
  status?: string;
  palette: Palette;
  intro: string;
  context?: string;
  decision: { title: string; detail: string };
  resultsLabel?: string;
  found?: string[];
  shipped: string[];
  shippedLabel?: string;
  measured?: Measured[];
  credit?: string;
  note?: string;
  /** Captions that add functional context beyond the image's accessible description. */
  mediaNotes?: Record<string, string>;
  plate: { desktop: Still; phone: Still };
  /** The loop for index cards and the case header. */
  hero: Loop;
  loops: Loop[];
  stills: Still[];
  pairs: Pair[];
};

export const CASES: CaseStudy[] = [
  {
    slug: 'tax-relief-counsel',
    name: 'Tax Relief Counsel',
    searchTitle: 'Tax Relief Counsel website and IRS tools',
    short: 'Tax Relief Counsel',
    group: 'practices',
    kind: 'law',
    kindLabel: 'Tax law firm · Washington, D.C.',
    sectors: ['firms'],
    services: ['Website', 'Interactive tools', 'Intake', 'Tracking', 'Ads'],
    domain: 'taxreliefcounsel.com',
    palette: { ground: '#112b42', ink: '#f4efe6', muted: '#c1cdd3', rule: 'rgba(244,239,230,0.18)', accent: '#e1c6a7' },
    intro: 'I rebuilt the firm’s website, from its library on IRS audits and offshore reporting to the way it screens new cases and measures which ads lead to enquiries.',
    context: 'I followed the path from a Google ad to the firm’s intake system and checked what the ad account counted as a lead.',
    decision: {
      title: 'Starting with the letter in hand',
      detail: 'A client might know the number on an IRS letter long before they know which service to ask for. I built a way to look up the letter, then worked with the firm’s criteria to decide which requests could go straight to scheduling and which needed the attorney’s review.',
    },
    resultsLabel: 'Launch checks',
    found: [
      'Most of the conversions in the ad reports were clicks on the consultation button.',
      'Audit campaigns were reaching people looking for the IRS phone number.',
      'A missing template had stripped the headings and bylines from archived posts.',
    ],
    shipped: [
      'Practice-area pages and tax information articles',
      'Interactive tax tools, including an IRS notice decoder',
      'Site search',
      'Google Ads conversion review',
      'Consultation intake with screening and CRM delivery',
      'Conversion tracking for successfully delivered enquiries',
      'Redirects for existing page addresses',
    ],
    measured: [
      { fact: '120 existing web addresses checked', how: 'I checked each redirect before launch so someone following an old link from a search result, bookmark or email could still reach the right page.' },
      { fact: 'A request counts when it reaches the firm', how: 'I changed the tracking to wait for delivery. Each request has its own ID to prevent double counting.' },
    ],
    mediaNotes: {
      'tax-relief-counsel/audits-top--desktop': 'Readers can start with the type of letter they received and follow the steps in an audit.',
      'tax-relief-counsel/decoder--desktop.mp4': 'The notice decoder identifies response deadlines and links readers to IRS guidance.',
      'tax-relief-counsel/consult--desktop': 'Requests are screened before scheduling and delivered in the firm’s existing CRM format.',
    },
    plate: {
      desktop: still('tax-relief-counsel/home-hero--desktop', 'Tax Relief Counsel home page with Ramy Shabana and links to foreign accounts and IRS audits.'),
      phone: still('tax-relief-counsel/home-hero--phone', 'Tax Relief Counsel home page on a phone.'),
    },
    hero: film('firm', 'Tax Relief Counsel, from the firm’s homepage through its searchable guides and IRS notice reader to consultation intake.'),
    loops: [
      { ...loop('tax-relief-counsel/decoder--desktop', 'The notice decoder: choosing a notice shows its deadline and what it means.'), once: true },
      { ...loop('tax-relief-counsel/map--desktop', 'The firm’s globe unfolds into a map of routes from Washington, D.C.'), once: true },
      film('firm-phone', 'The firm’s foreign accounts guide, notice reader and consultation form on a phone.', 'phone'),
    ],
    stills: [
      still('tax-relief-counsel/practice--desktop', 'The directory groups the firm’s services by the problem the visitor faces.'),
      still('tax-relief-counsel/audits-top--desktop', 'The audit guide with an illustrated summary and links to each section.'),
      still('tax-relief-counsel/foreign-top--desktop', 'The foreign accounts guide links to a comparison of reporting forms.'),
      still('tax-relief-counsel/decoder--desktop', 'The notice reader with Letter 2205 / 566 selected.'),
      still('tax-relief-counsel/audits-figure--desktop', 'A figure from the audits page showing the letters of an audit and the response window each one opens.'),
      still('tax-relief-counsel/foreign-figure--desktop', 'A figure from the foreign accounts page: a line of questions that leads to the reporting procedure that applies.'),
      still('tax-relief-counsel/consult--desktop', 'The consultation request form, which screens each request before anyone books.'),
      still('tax-relief-counsel/guides--desktop', 'Tax Problems Explained: the guides grouped by issue, with a search for a notice, form or problem.'),
      still('tax-relief-counsel/attorney--desktop', 'The attorney’s profile page.'),
      still('tax-relief-counsel/decoder--phone', 'The notice decoder on a phone.'),
      still('tax-relief-counsel/consult--phone', 'The consultation request on a phone.'),
      still('tax-relief-counsel/audits-top--phone', 'The IRS audits page on a phone.'),
      still('tax-relief-counsel/foreign-top--phone', 'The foreign accounts guide on a phone.'),
    ],
    pairs: [
      {
        before: baStill('tax-relief-counsel/old-home-hero--desktop', 'The old WordPress home page.'),
        after: baStill('tax-relief-counsel/home-hero--desktop', 'The rebuilt home page.'),
        label: 'Home page, the old WordPress site and the rebuild.',
      },
      {
        before: baStill('tax-relief-counsel/old-audits-top--desktop', 'The old IRS audits page.'),
        after: baStill('tax-relief-counsel/audits-top--desktop', 'The rebuilt IRS audits page.'),
        label: 'The IRS audits page, old and new.',
      },
      {
        before: baStill('tax-relief-counsel/old-home-hero--phone', 'The old home page on a phone.'),
        after: baStill('tax-relief-counsel/home-hero--phone', 'The rebuilt home page on a phone.'),
        label: 'Home on a phone, old and new.',
      },
    ],
  },
  {
    slug: 'endorphins',
    name: 'Endorphins Health and Wellness Centre',
    searchTitle: 'Endorphins website and online booking',
    short: 'Endorphins',
    group: 'practices',
    kind: 'clinic',
    kindLabel: 'Multidisciplinary clinic · Burlington',
    sectors: ['clinics'],
    services: ['Website', 'Booking', 'Business Profile', 'Tracking', 'Ads plan'],
    domain: 'endorphinshealth.com',
    palette: { ground: '#e2eadb', ink: '#18230f', muted: '#4f5e45', rule: 'rgba(24,35,15,0.14)', accent: '#4d7c22' },
    intro: 'I rebuilt the clinic’s website so patients can meet the team, compare services and find a time with the right practitioner.',
    decision: {
      title: 'When the calendar fills up',
      detail: 'I connected the advertising pages to the clinic’s live schedule. When massage appointments became scarce, I moved part of the ad budget to physiotherapy, where there was room for new patients.',
    },
    context: 'The clinic owns its advertising and analytics accounts. Access is shared with the people managing them.',
    found: [
      'Search visits came almost entirely from people who already knew the clinic’s name.',
      'There was no way to tell which bookings came from the site.',
      'Only some practitioners could be booked online.',
    ],
    shipped: [
      'Service and practitioner pages with booking links',
      'Three ad landing pages with appointment availability from Jane',
      'Cross-domain booking analytics with Jane',
      'Google Business Profile categories and clinic information',
      'An advertising budget model and account handover guide',
    ],
    credit: 'The 2024 screens are the Internet Archive’s copies of the previous site: the home page as archived on 18 August 2024, the services page on 10 October 2024.',
    mediaNotes: {
      'endorphins/lp-physio--desktop': 'Appointment availability comes from Jane, connecting the ad landing page to the clinic’s booking system.',
    },
    plate: {
      desktop: still('endorphins/home-hero--desktop', 'Endorphins home page: a navy hero listing six disciplines, with practitioner photos beside each.'),
      phone: still('endorphins/home-hero--phone', 'Endorphins home page on a phone.'),
    },
    hero: loop('endorphins/hero-index--desktop', 'Moving down the discipline index on the home page.'),
    loops: [
      loop('endorphins/lp-scene--desktop', 'The physiotherapy ad page: its opening gives way to the treatment room as the page scrolls.'),
      loop('endorphins/clinic-scene--desktop', 'The clinic section of the home page, moving through its three scenes.'),
      loop('endorphins/team-filter--desktop', 'The team, filtered by discipline.'),
      loop('endorphins/home-scroll--phone', 'The home page on a phone.'),
      loop('endorphins/lp-scroll--phone', 'The physiotherapy ad page on a phone, down to the booking bar.'),
    ],
    stills: [
      still('endorphins/lp-physio--desktop', 'The physiotherapy ad page, with the next openings read live from Jane.'),
      still('endorphins/profile--desktop', 'A practitioner’s profile, with his next openings under the booking button.'),
      still('endorphins/book--desktop', 'The booking page: practitioners by discipline, each with the next openings.'),
      still('endorphins/menu--desktop', 'The services menu open over the home page.'),
      still('endorphins/team--desktop', 'The team page, filterable by discipline.'),
      still('endorphins/clinic--desktop', 'The clinic section of the home page, over a photograph of a treatment room.'),
      still('endorphins/lp-chiro--desktop', 'The chiropractic ad page.'),
      still('endorphins/index--desktop', 'The discipline index up close.'),
      still('endorphins/lp-physio--phone', 'The ad page on a phone, with the openings under the booking button.'),
      still('endorphins/profile--phone', 'A practitioner’s profile on a phone.'),
      still('endorphins/book--phone', 'The booking page on a phone.'),
      still('endorphins/menu--phone', 'The menu on a phone.'),
      still('endorphins/team--phone', 'The team page on a phone.'),
    ],
    pairs: [
      {
        before: baStill('endorphins/old-home-hero--desktop', 'The clinic’s previous home page in 2024: a photograph of a soccer player in a slider, under a grey menu bar.'),
        after: baStill('endorphins/home-hero-ba--desktop', 'The home page now.'),
        label: 'Home page, 2024 and now.',
      },
      {
        before: baStill('endorphins/old-services--desktop', 'The previous services page in October 2024: one long column of text beside a table of reception hours.'),
        after: baStill('endorphins/services-ba--desktop', 'The services page now.'),
        label: 'The services page, October 2024 and now.',
      },
      {
        before: baStill('endorphins/old-home-hero--phone', 'The previous home page on a phone in 2024.'),
        after: baStill('endorphins/home-hero-ba--phone', 'The home page on a phone now.'),
        label: 'Home on a phone, 2024 and now.',
      },
    ],
  },
  {
    slug: 'physiomax',
    name: 'PhysioMax Wellness',
    searchTitle: 'PhysioMax booking and Google Ads tracking',
    short: 'PhysioMax',
    group: 'practices',
    kind: 'clinic',
    kindLabel: 'Physiotherapy clinic · Burlington',
    sectors: ['clinics'],
    services: ['Redesign', 'Booking', 'Tracking', 'Ads', 'Privacy pages'],
    domain: 'physiomaxwellness.ca',
    palette: { ground: '#eef1f4', ink: '#132f45', muted: '#4b6275', rule: 'rgba(19,47,69,0.14)', accent: '#c4561f' },
    intro: 'I redesigned the clinic’s existing site and rebuilt its Google Ads campaigns around bookings and phone calls.',
    decision: {
      title: 'Where the bookings went',
      detail: 'Patients were booking in Jane, but those appointments were missing from Analytics. I compared the settings with a working setup, fixed the connection in Jane and matched ad results with the clinic’s records.',
    },
    context: 'The work was carried out on the clinic’s existing site and Jane booking system.',
    found: [
      'Book Appointment linked to nothing.',
      'Demo pages were indexed in Google.',
      'There was no privacy policy, despite health forms.',
      'There was no analytics setup connecting bookings to the site or ads.',
      'The ads were optimising for taps on map directions.',
    ],
    shipped: [
      'Service, practitioner and condition pages',
      'A body chart linking body areas to conditions and practitioners',
      'Jane booking links and conversion tracking',
      'Google Ads and an automated booking report for the owner',
      'Privacy and terms pages for the site’s forms',
      'Search Console setup',
    ],
    measured: [
      { fact: 'All 11 practitioners bookable directly' },
    ],
    mediaNotes: {
      'physiomax/treat--desktop': 'Choosing a body area links patients to the relevant conditions and the practitioners who treat them.',
    },
    plate: {
      desktop: still('physiomax/home-hero--desktop', 'PhysioMax home page: a deep navy hero reading “Move better, recover faster, live pain-free”.'),
      phone: still('physiomax/home-hero--phone', 'PhysioMax home page on a phone.'),
    },
    hero: loop('physiomax/treat-chart--desktop', 'The body chart: choosing an area shows its conditions and who treats them.'),
    loops: [loop('physiomax/home-scroll--phone', 'The home page on a phone.')],
    stills: [
      still('physiomax/treat--desktop', 'The body chart with the knee chosen.'),
      still('physiomax/care--desktop', 'Services beside an isometric drawing of the clinic.'),
      still('physiomax/clinic--desktop', 'The care section of the home page.'),
      still('physiomax/treat--phone', 'The body chart on a phone.'),
      still('physiomax/service--phone', 'A service page on a phone.'),
    ],
    pairs: [
      {
        before: baStill('physiomax/old-home-hero--desktop', 'The home page in August.'),
        after: baStill('physiomax/home-hero--desktop', 'The home page now.'),
        label: 'Home page, August and now.',
      },
      {
        before: baStill('physiomax/old-service--desktop', 'The physiotherapy page in August.'),
        after: baStill('physiomax/service--desktop', 'The physiotherapy page now.'),
        label: 'The physiotherapy page, August and now.',
      },
    ],
  },
  {
    slug: 'kinetikare',
    name: 'KinetiKare Physiotherapy',
    searchTitle: 'KinetiKare website and search marketing',
    short: 'KinetiKare',
    group: 'practices',
    kind: 'own-practice',
    kindLabel: 'Physiotherapy · Burlington',
    sectors: ['clinics'],
    services: ['Content', 'Search', 'Speed', 'Ads', 'Measurement'],
    domain: 'kinetikarephysio.com',
    palette: { ground: '#f1ede4', ink: '#1a2233', muted: '#5d6370', rule: 'rgba(26,34,51,0.14)', accent: '#94733f' },
    intro: 'I built an illustrated library where people can look up a phrase from a scan report, explore a painful area or compare conditions.',
    decision: {
      title: 'The questions behind a search',
      detail: 'Searches for fluid on the knee showed me what my guide was missing. People wanted to know what it felt like and how long it lasted. I added those answers and used similar searches to plan guides to other scan findings.',
    },
    shippedLabel: 'On the site',
    shipped: [
      'Condition guides and body-region navigation',
      'An interactive symptom pattern check',
      'Search across conditions, guides and treatments',
      'Online booking links and a call-back form',
      'Google Ads and conversion tracking',
    ],
    plate: {
      desktop: still('kinetikare/home-hero--desktop', 'KinetiKare home page: a wall of anatomical condition plates beside a vertical wordmark and the gold headline “The Art of Care.”'),
      phone: still('kinetikare/home-hero--phone', 'KinetiKare home page on a phone: condition plates above the wordmark and headline.'),
    },
    hero: loop('kinetikare/hero-drift--desktop', 'The home page opening: columns of condition plates drifting past the headline.'),
    loops: [
      loop('kinetikare/atlas--desktop', 'The body-region guide on the home page, with an anatomical painting beside each region’s conditions.'),
      loop('kinetikare/quiz--desktop', 'The pattern check on a condition page: a few questions, never a diagnosis.'),
      loop('kinetikare/guide--desktop', 'From the body-region guide into a scan report guide: its illustrated views of the knee, and what a report’s word for the amount of fluid means.'),
      loop('kinetikare/hero-drift--phone', 'The home page opening on a phone.'),
      loop('kinetikare/home-scroll--phone', 'The home page on a phone.'),
      loop('kinetikare/guide--phone', 'The scan report guide on a phone: the word “Moderate” opens its meaning, and the section strip follows the page.'),
    ],
    stills: [
      still('kinetikare/atlas--desktop', 'The home page body-region guide, showing knee conditions beside an anatomical painting of the knee.'),
      still('kinetikare/condition--desktop', 'A condition page with its side panel: an anatomical plate, the sections, and a search of the page for “stairs”.'),
      still('kinetikare/knee-hub--desktop', 'The knee pain page, opened by an anatomical plate of the knee.'),
      still('kinetikare/pattern-result--desktop', 'The pattern check’s result, setting the reader’s answers beside two knee conditions.'),
      still('kinetikare/journey--desktop', 'The care journey on the home page, in four steps.'),
      still('kinetikare/treatment--desktop', 'The dry needling page, with plates of the conditions it is used for.'),
      still('kinetikare/menu--desktop', 'The conditions menu, grouped by body region.'),
      still('kinetikare/search--desktop', 'Site search, with results for “knee” across regions and conditions.'),
      still('kinetikare/services--desktop', 'The home page treatment services and fees.'),
      still('kinetikare/atlas--phone', 'The body-region guide on a phone.'),
      still('kinetikare/knee-hub--phone', 'The knee pain page on a phone.'),
      still('kinetikare/condition--phone', 'A condition page on a phone.'),
      still('kinetikare/page-map--phone', 'A condition page’s section map on a phone.'),
      still('kinetikare/menu--phone', 'The menu on a phone, with the conditions by body region.'),
      still('kinetikare/heel--phone', 'The plantar fasciitis page on a phone.'),
    ],
    pairs: [],
  },
  {
    slug: 'folio',
    name: 'Folio',
    searchTitle: 'Folio job search app and Claude API',
    short: 'Folio',
    group: 'beyond',
    kind: 'app',
    kindLabel: 'Private web app',
    sectors: [],
    services: ['App design', 'Claude API', 'Automation'],
    domain: '',
    status: 'All examples use fictional data',
    palette: { ground: '#d8e9fa', ink: '#102e48', muted: '#3d5871', rule: 'rgba(16,46,72,0.18)', accent: '#005cb9' },
    intro: 'I built a private app that finds job openings, compares them with a resumé and learns which roles the applicant wants to pursue.',
    decision: {
      title: 'What counts as a good match?',
      detail: 'In the demo, the job that fits the applicant’s experience most closely ranks third by pay. I put both comparisons on the same screen, with the resumé entry behind each match a click away.',
    },
    shipped: [
      'Daily job board checks and deadline tracking',
      'Claude API integration for matching job requirements to confirmed experience',
      'Pay comparisons and ranking rules the applicant controls',
      'Resumé reviews that take earlier feedback into account',
      'Cover letter drafts checked against facts cleared for each employer',
      'Application tracking from the first draft to interviews and offers',
    ],
    mediaNotes: {
      'folio/evidence--desktop.mp4': 'The original resumé entry opens beside the job requirements.',
      'folio/comparison--desktop': 'The applicant can compare the same two jobs by pay or by how closely they match the resumé.',
      'folio/profile--desktop': 'The applicant decides which details can go into a letter, which stay internal and which stay private.',
      'folio/pay--phone.mp4': 'The best match ranks third by pay.',
    },
    plate: {
      desktop: still('folio/home-hero--desktop', 'Folio’s morning shortlist beside a chart of posted pay ranges.'),
      phone: still('folio/home-hero--phone', 'The operations planning job on a phone, with its pay range, deadline and requirements.'),
    },
    hero: loop('folio/today--desktop', 'Beside the morning shortlist, the pay chart changes from salary order to best match.'),
    loops: [
      loop('folio/evidence--desktop', 'The warehouse scheduling entry expands beside the list of jobs to show how the applicant planned shifts.'),
      loop('folio/pay--phone', 'The pay chart on a phone switches between salary and fit.'),
    ],
    stills: [
      still('folio/comparison--desktop', 'Posted pay ranges for two planning jobs on the same scale.'),
      still('folio/profile--desktop', 'The profile lists work experience with a separate privacy setting for each entry.'),
      still('folio/role--phone', 'The opened posting links each requirement to experience from the applicant’s resumé.'),
      still('folio/applications--phone', 'Applications grouped by stage on a phone, with deadlines and links to draft letters.'),
    ],
    pairs: [],
  },
  {
    slug: 'travel-journal',
    name: 'David & Daria',
    searchTitle: 'David & Daria’s travel journal',
    short: 'David & Daria',
    group: 'beyond',
    kind: 'brand',
    kindLabel: 'Personal travel brand',
    sectors: [],
    services: ['Design', 'Website', 'Motion'],
    domain: 'daria-travel.vercel.app',
    status: 'Not public yet',
    palette: { ground: '#182d3d', ink: '#f6f1e7', muted: '#b4c0c8', rule: 'rgba(246,241,231,0.16)', accent: '#e3a07d' },
    intro: 'What began as Daria’s travel journal grew into a brand she shares with David. I redesigned it around their trips together and the travel club they belong to.',
    decision: {
      title: 'From their travels to yours',
      detail: 'Their photographs tell you what a trip to Portugal might look like. Whether the club makes sense for your trip depends on where and when you go. I showed the public and member rates for the same hotel stay side by side, with a way to ask the couple about your own dates.',
    },
    shipped: [
      'Editorial page design using the clients’ travel photography',
      'Travel pages and a country stamp index',
      'Animated transitions between journal chapters',
      'Travel club membership details and hotel rate comparisons',
      'A way to request a comparison for a specific trip',
    ],
    plate: {
      desktop: still('travel-journal/home-hero--desktop', 'Travel journal home page: a woman seated on a sand dune above an oasis town, beside the headline “A change of scenery.”'),
      phone: still('travel-journal/home-hero--phone', 'Travel journal home page on a phone.'),
    },
    hero: loop('travel-journal/opening--desktop', 'The journal’s cover opening onto the home page on a full load.'),
    loops: [
      film('chapter', 'The journal moves from the cover into the couple’s introduction.'),
      {
        src: '/objects/hero/reels/travel-journal-phone.mp4', poster: '/objects/hero/reels/travel-journal-phone.webp',
        w: 390, h: 844, v: 471881, device: 'phone', once: true, label: 'The postcard opens onto the country index on a phone.',
      },
    ],
    stills: [
      still('travel-journal/travels-top--desktop', 'Our Travels opens on a postcard headed “Wish you were here.”'),
      still('travel-journal/stamps--desktop', 'Every country on one sheet of stamps.'),
      still('travel-journal/hello--desktop', 'An introduction beside a photograph of the couple.'),
      journal('peru'),
      journal('peru', 'phone'),
      journal('portugal'),
      journal('club'),
      still('travel-journal/footer--desktop', 'The footer, set in large type.'),
      still('travel-journal/travels-top--phone', 'The postcard on a phone.'),
    ],
    pairs: [],
  },
  {
    slug: 'techniques-combat',
    name: 'Techniques Combat',
    searchTitle: 'Shopify updates for Techniques Combat',
    short: 'Techniques Combat',
    group: 'practices',
    kind: 'store',
    kindLabel: STORE_SCOPE,
    sectors: ['stores'],
    services: ['Theme updates', 'Product pages', 'Mobile speed', 'Ad tracking'],
    domain: 'techniquescombat.com',
    palette: { ground: '#161615', ink: '#eeeeee', muted: '#a3a3a3', rule: 'rgba(238,238,238,0.14)', accent: '#d4b04a' },
    intro: STORE_INTRO,
    decision: {
      title: 'Keeping the size a shopper chose',
      detail: 'A shopper could choose one glove size and get another in the cart. The bundle app reset the selection as it loaded. I made it carry the chosen size through and checked the result in test carts.',
    },
    shippedLabel: 'My contribution',
    found: [
      'The tag manager was loading twice.',
      'The homepage slideshow delayed the largest visible element.',
    ],
    shipped: [
      'Homepage updates for video and shoppable reels',
      'Product page updates to keep the add-to-bag button in view',
      'Mobile image layouts and collection navigation',
      'Ad tracking review and recommendations for measuring purchases',
      'Updates to the privacy policy and terms pages',
    ],
    plate: {
      desktop: still('techniques-combat/home-hero--desktop', 'Techniques Combat home page: a dark video hero reading “Gold Standard” over a boxer in a ring.'),
      phone: still('techniques-combat/home-hero--phone', 'Techniques Combat home page on a phone.'),
    },
    hero: loop('techniques-combat/hero-film--desktop', 'The hero film on the home page.'),
    loops: [
      loop('techniques-combat/film-strip--desktop', 'The film strip: short reels, each one shoppable.'),
      loop('techniques-combat/hero-film--phone', 'The hero on a phone.'),
      loop('techniques-combat/product-scroll--phone', 'A product page on a phone, down to the add-to-bag bar.'),
    ],
    stills: [
      still('techniques-combat/product--desktop', 'The product page for a pair of MMA gloves.'),
      still('techniques-combat/sale--desktop', 'The home page during the Black Friday campaign: a sale headline over red gloves, with a countdown.'),
      still('techniques-combat/campaign--desktop', 'The campaign tiles on the home page: boxing gloves, Muay Thai shorts and apparel.'),
      still('techniques-combat/collection--desktop', 'The gloves collection page.'),
      still('techniques-combat/product--phone', 'The product page on a phone.'),
      still('techniques-combat/sale--phone', 'The Black Friday campaign on a phone.'),
    ],
    pairs: [
      {
        before: baStill('techniques-combat/old-home-hero--desktop', 'The home page on the previous theme.'),
        after: baStill('techniques-combat/home-hero--desktop', 'The updated home page.'),
        label: 'Home page before and after the theme updates.',
      },
      {
        before: baStill('techniques-combat/old-product--desktop', 'The product page on the previous theme.'),
        after: baStill('techniques-combat/product--desktop', 'The updated product page.'),
        label: 'The product page, old and new.',
      },
      {
        before: baStill('techniques-combat/old-home-hero--phone', 'The previous home page on a phone.'),
        after: baStill('techniques-combat/home-hero--phone', 'The updated home page on a phone.'),
        label: 'Home on a phone, old and new.',
      },
    ],
  },
  {
    slug: 'wedding',
    name: 'A destination wedding',
    searchTitle: 'Peru wedding website and online RSVPs',
    short: 'Wedding',
    group: 'beyond',
    kind: 'event',
    kindLabel: 'Destination wedding · Peru',
    sectors: [],
    services: ['Website', 'RSVP', 'Google Sheets'],
    domain: 'david-daria.com',
    palette: { ground: '#f2f1ec', ink: '#1e2630', muted: '#5e6b78', rule: 'rgba(30,38,48,0.14)', accent: '#90672b' },
    intro: 'I built a wedding invitation for guests travelling to Peru, with the weekend plans, travel details and online RSVPs.',
    decision: {
      title: 'Who’s coming to Machu Picchu?',
      detail: 'Guests could join the couple for an optional trip to Machu Picchu. I included the trip in the RSVP so the couple could see who was coming to each event in the same spreadsheet.',
    },
    shipped: [
      'Wedding details and travel information for guests',
      'RSVP form connected to the couple’s Google Sheet',
      'An optional Machu Picchu trip itinerary',
    ],
    credit: 'The Peru landscape photographs are licensed stock.',
    mediaNotes: {
      'wedding/rsvp--phone': 'RSVP responses, including the optional Machu Picchu trip, are saved to the couple’s Google Sheet.',
    },
    plate: {
      desktop: still('wedding/hero--desktop', 'Wedding site opening: the couple photographed in a gold-ruled frame above their names and the date.'),
      phone: still('wedding/hero--phone', 'The wedding site on a phone.'),
    },
    // Shown as its still: the opening is only the photograph settling in
    hero: { ...loop('wedding/opening--desktop', 'Wedding site opening: the couple photographed in a gold-ruled frame above their names and the date.'), hold: true },
    loops: [
      loop('wedding/itinerary--desktop', 'The Machu Picchu itinerary, pinned while its days pass by.'),
      loop('wedding/home-scroll--phone', 'On a phone, from the photograph into the welcome and their story.'),
    ],
    stills: [
      still('wedding/began--desktop', 'Machu Picchu, where the proposal happened, as a full-width band.'),
      still('wedding/lima--desktop', 'Getting to Lima: the travel chapter opens on an aerial photograph of Miraflores.'),
      still('wedding/save--desktop', 'The save-the-date band, over a photograph of the couple.'),
      still('wedding/thanks--desktop', 'The thank-you at the end, with the couple’s names set in an arch.'),
      still('wedding/began--phone', 'The Machu Picchu band on a phone.'),
      still('wedding/save--phone', 'The save-the-date on a phone.'),
      still('wedding/rsvp--phone', 'The RSVP on a phone: one form for both guests and the Machu Picchu trip.'),
    ],
    pairs: [],
  },
];

export const caseBySlug = (slug: string) => CASES.find((c) => c.slug === slug);
export const PRACTICE_CASES = CASES.filter((c) => c.group === 'practices');
export const BEYOND_CASES = CASES.filter((c) => c.group === 'beyond');
