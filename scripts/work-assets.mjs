// Which captures the site uses. Sources live outside the repo, in the capture folder
// (C:\Work\Portfolio\captures-2026-10, or a case's captureRoot); `npm run assets` turns them into responsive
// AVIF/WebP files under public/work-media and writes src/content/media.generated.ts.
export const CAPTURES = 'C:/Work/Portfolio/captures-2026-11-30';
// The earlier shoot, still the source of a few "before" screens and the Maps listing (entries with `from`).
export const EARLIER = 'C:/Work/Portfolio/captures-2026-10';
// Frame-by-frame smooth loops that return cleanly to frame 0 (no seamless crossfade needed).
export const SMOOTH = 'C:/Work/Portfolio/captures-2026-12-16';
// Tax Relief Counsel and KinetiKare, shot again on 17 December 2026 (stills and recordings, frame by frame).
export const FRESH = 'C:/Work/Portfolio/captures-2026-12-17';

// still: [source path relative to the case folder, output name, options]
// options.crop: sharp extract box in source pixels; options.ba: also export a before/after copy
export const ASSETS = {
  'tax-relief-counsel': {
    dir: 'trc',
    // The live site (taxreliefcounsel.com), 17 December 2026. Jobs: _jobs/trc-stills.mjs and _jobs/trc.mjs there.
    captureRoot: FRESH,
    heroRoot: FRESH,
    stills: [
      ['stills/home-hero--desktop.png', 'home-hero--desktop', { ba: true }],
      ['stills/home-hero--phone.png', 'home-hero--phone', { ba: true }],
      ['stills/home-decoder--desktop.png', 'decoder--desktop'],
      ['stills/home-decoder--phone.png', 'decoder--phone'],
      ['stills/home-practice--desktop.png', 'practice--desktop'],
      ['stills/guides--desktop.png', 'guides--desktop'],
      // The introduction beside the Google reviews, from the preview of 13 December (not shot again: reviews stay out of frame)
      ['stills/home-reviews--desktop.png', 'reviews--desktop', { from: 'C:/Work/Portfolio/captures-2026-12-13' }],
      ['stills/home-hero--desktop.png', 'chip-headline', { crop: { left: 132, top: 300, width: 1250, height: 900 } }],
      ['stills/home-map--desktop.png', 'map--desktop'],
      ['stills/audits-figure--desktop.png', 'audits-figure--desktop'],
      ['stills/foreign-figure--desktop.png', 'foreign-figure--desktop'],
      ['stills/audits-top--desktop.png', 'audits-top--desktop', { ba: true }],
      ['stills/audits-top--phone.png', 'audits-top--phone'],
      ['stills/foreign-top--desktop.png', 'foreign-top--desktop'],
      ['stills/foreign-top--phone.png', 'foreign-top--phone'],
      ['stills/consult--desktop.png', 'consult--desktop'],
      ['stills/consult--phone.png', 'consult--phone'],
      ['stills/attorney--desktop.png', 'attorney--desktop'],
      // The old WordPress site, as it was before the launch (captured 2026-11-30)
      ['before/old-home-hero--desktop.png', 'old-home-hero--desktop', { ba: true, only: 'ba', from: CAPTURES }],
      ['before/old-home-hero--phone.png', 'old-home-hero--phone', { ba: true, only: 'ba', from: CAPTURES }],
      ['before/old-audits-top--desktop.png', 'old-audits-top--desktop', { ba: true, only: 'ba', from: CAPTURES }],
    ],
    loops: [
      ['loops/home-scroll--phone.mp4', 'home-scroll--phone', { cleanLoop: true }],
      ['loops/home-scroll--desktop.mp4', 'home-scroll--desktop', { cleanLoop: true }],
      ['loops/decoder--desktop.mp4', 'decoder--desktop', { cleanLoop: true }],
      ['loops/map--desktop.mp4', 'map--desktop', { cleanLoop: true }],
    ],
  },
  endorphins: {
    dir: 'endorphins',
    stills: [
      ['stills/home-hero--desktop.png', 'home-hero--desktop'],
      ['stills/home-hero--phone.png', 'home-hero--phone'],
      ['stills/home-hero-pair--desktop.png', 'home-hero-ba--desktop', { ba: true, only: 'ba' }],
      ['stills/home-hero--phone.png', 'home-hero-ba--phone', { ba: true, only: 'ba' }],
      ['stills/services-top--desktop.png', 'services-ba--desktop', { ba: true, only: 'ba' }],
      ['stills/home-index--desktop.png', 'index--desktop'],
      ['stills/nav-services--desktop.png', 'menu--desktop'],
      ['stills/menu--phone.png', 'menu--phone'],
      ['stills/home-clinic--desktop.png', 'clinic--desktop'],
      ['stills/lp-physio--desktop.png', 'lp-physio--desktop'],
      ['stills/lp-physio--phone.png', 'lp-physio--phone'],
      ['stills/lp-chiro--desktop.png', 'lp-chiro--desktop'],
      ['stills/profile--desktop.png', 'profile--desktop'],
      ['stills/profile--phone.png', 'profile--phone'],
      ['stills/book--desktop.png', 'book--desktop'],
      ['stills/book--phone.png', 'book--phone'],
      ['stills/team--desktop.png', 'team--desktop'],
      ['stills/team--phone.png', 'team--phone'],
      // The clinic's Google Maps listing (captured 2026-10-27), around the pin, for "Google profiles"
      ['stills/maps-listing--desktop.png', 'chip-map', { crop: { left: 1240, top: 690, width: 640, height: 305 }, from: EARLIER }],
      // The Book Appointment button in the header, for "booking"
      ['stills/home-hero--desktop.png', 'chip-book', { crop: { left: 2240, top: 84, width: 420, height: 146 } }],
      // The old site, from the Internet Archive's Wayback Machine (snapshots listed in before/_sources.json):
      // the home page as captured on 18 August 2024, the services page on 10 October 2024
      ['before/old-2024-home-hero--desktop.png', 'old-home-hero--desktop', { ba: true, only: 'ba' }],
      ['before/old-2024-home-hero--phone.png', 'old-home-hero--phone', { ba: true, only: 'ba' }],
      ['before/old-2024-services--desktop.png', 'old-services--desktop', { ba: true, only: 'ba' }],
    ],
    loops: [
      ['loops/hero-index--desktop.mp4', 'hero-index--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/lp-scene--desktop.mp4', 'lp-scene--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/clinic-scene--desktop.mp4', 'clinic-scene--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/team-filter--desktop.mp4', 'team-filter--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/home-scroll--phone.mp4', 'home-scroll--phone', { from: SMOOTH, cleanLoop: true }],
      ['loops/lp-scroll--phone.mp4', 'lp-scroll--phone', { from: SMOOTH, cleanLoop: true }],
    ],
  },
  physiomax: {
    dir: 'physiomax',
    stills: [
      ['stills/home-hero--desktop.png', 'home-hero--desktop', { ba: true }],
      ['stills/home-hero--phone.png', 'home-hero--phone'],
      // The heading, the drawing of the clinic and the list of services
      ['stills/home-care--desktop.png', 'care--desktop', { crop: { left: 0, top: 0, width: 2720, height: 1700 } }],
      ['stills/home-clinic--desktop.png', 'clinic--desktop', { crop: { left: 0, top: 0, width: 2880, height: 1800 } }],
      ['stills/treat--desktop.png', 'treat--desktop'],
      ['stills/treat--phone.png', 'treat--phone'],
      ['stills/service--desktop.png', 'service--desktop', { ba: true }],
      ['stills/service--phone.png', 'service--phone'],
      // August's pages, cut to the same height as today's shots of the same pages
      ['before/old-home-hero-aug--desktop.png', 'old-home-hero--desktop', { ba: true, only: 'ba', from: EARLIER, crop: { left: 0, top: 0, width: 2880, height: 1620 } }],
      ['before/old-service-aug--desktop.png', 'old-service--desktop', { ba: true, only: 'ba', from: EARLIER, crop: { left: 0, top: 0, width: 2880, height: 1264 } }],
    ],
    loops: [
      ['loops/treat-chart--desktop.mp4', 'treat-chart--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/home-scroll--phone.mp4', 'home-scroll--phone', { from: SMOOTH, cleanLoop: true }],
    ],
  },
  kinetikare: {
    dir: 'kinetikare',
    stills: [
      ['stills/home-hero--desktop.png', 'home-hero--desktop'],
      ['stills/home-hero--phone.png', 'home-hero--phone'],
      ['stills/home-atlas--desktop.png', 'atlas--desktop'],
      ['stills/home-atlas--phone.png', 'atlas--phone'],
      ['stills/home-journey--desktop.png', 'journey--desktop'],
      ['stills/home-services--desktop.png', 'services--desktop', { crop: { left: 0, top: 0, width: 2880, height: 1800 } }],
      ['stills/home-menu--desktop.png', 'menu--desktop'],
      ['stills/search--desktop.png', 'search--desktop'],
      ['stills/knee-hub--desktop.png', 'knee-hub--desktop'],
      ['stills/knee-hub--phone.png', 'knee-hub--phone'],
      ['stills/condition-find--desktop.png', 'condition--desktop'],
      ['stills/condition--phone.png', 'condition--phone'],
      ['stills/condition-result--desktop.png', 'pattern-result--desktop'],
      ['stills/treatment--desktop.png', 'treatment--desktop'],
      ['stills/heel--phone.png', 'heel--phone'],
      ['stills/menu--phone.png', 'menu--phone'],
      ['stills/condition-map--phone.png', 'page-map--phone'],
    ],
    // Recordings shot on 17 December 2026 (_jobs/kinetikare.mjs in FRESH): the drifting wall and the region guide with
    // a camera, a page change from the home page into a guide and back, and the guide on a phone. The pattern check and
    // the phone home page are the frame-by-frame takes of 16 December.
    heroRoot: FRESH,
    loops: [
      ['loops/hero-drift--desktop.mp4', 'hero-drift--desktop', { from: FRESH, cleanLoop: true }],
      ['loops/hero-drift--phone.mp4', 'hero-drift--phone', { from: FRESH, cleanLoop: true }],
      ['loops/atlas--desktop.mp4', 'atlas--desktop', { from: FRESH, cleanLoop: true }],
      ['loops/quiz--desktop.mp4', 'quiz--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/guide--desktop.mp4', 'guide--desktop', { from: FRESH, cleanLoop: true }],
      ['loops/reviews--desktop.mp4', 'reviews--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/home-scroll--phone.mp4', 'home-scroll--phone', { from: SMOOTH, cleanLoop: true }],
      ['loops/guide--phone.mp4', 'guide--phone', { from: FRESH, cleanLoop: true }],
      ['loops/condition-scroll--phone.mp4', 'condition-scroll--phone', { from: SMOOTH, cleanLoop: true }],
    ],
  },
  'techniques-combat': {
    dir: 'techniques',
    stills: [
      // On 30 November the store's hero carried its Black Friday campaign on every slide. The cover and
      // the hero film stay on the October frames, which show the redesign as it stands the rest of the
      // year; the campaign is shown as its own picture.
      ['stills/hero-burst--desktop--t7000.png', 'home-hero--desktop', { ba: true, from: EARLIER }],
      ['stills/hero-burst--phone--t8500.png', 'home-hero--phone', { ba: true, from: EARLIER }],
      ['stills/hero-burst--desktop--t17000.png', 'sale--desktop'],
      ['stills/hero-burst--phone--t17000.png', 'sale--phone'],
      // The three campaign tiles, without the white bands above and below them
      ['stills/home-campaign--desktop.png', 'campaign--desktop', { crop: { left: 0, top: 176, width: 2880, height: 1192 } }],
      ['stills/product--desktop.png', 'product--desktop', { ba: true }],
      ['stills/product--phone.png', 'product--phone'],
      ['stills/collection--desktop.png', 'collection--desktop'],
      ['before/old-home-hero--desktop.png', 'old-home-hero--desktop', { ba: true, only: 'ba' }],
      ['before/old-home-hero--phone.png', 'old-home-hero--phone', { ba: true, only: 'ba' }],
      ['before/old-product--desktop.png', 'old-product--desktop', { ba: true, only: 'ba' }],
    ],
    loops: [
      ['loops/hero-film--desktop.mp4', 'hero-film--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/hero-film--phone.mp4', 'hero-film--phone', { from: SMOOTH, cleanLoop: true }],
      ['loops/film-strip--desktop.mp4', 'film-strip--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/product-scroll--phone.mp4', 'product-scroll--phone', { from: SMOOTH, cleanLoop: true }],
    ],
  },
  folio: {
    dir: 'folio',
    captureRoot: 'C:/Work/Portfolio/captures-2026-12-12',
    stills: [
      ['stills/light/home-hero--desktop.png', 'home-hero--desktop'],
      ['stills/light/home-hero--phone.png', 'home-hero--phone'],
      ['stills/light/comparison--desktop.png', 'comparison--desktop'],
      ['stills/profile--desktop.png', 'profile--desktop'],
      ['stills/light/role--phone.png', 'role--phone'],
      ['stills/light/applications--phone.png', 'applications--phone'],
    ],
    loops: [
      ['loops/today--desktop.mp4', 'today--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/evidence--desktop.mp4', 'evidence--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/pay--phone.mp4', 'pay--phone', { from: SMOOTH, cleanLoop: true }],
    ],
  },
  'travel-journal': {
    dir: 'travel',
    stills: [
      ['stills/home-hero--desktop.png', 'home-hero--desktop'],
      ['stills/home-hero--phone.png', 'home-hero--phone'],
      ['stills/home-hello--desktop.png', 'hello--desktop'],
      ['stills/travels-top--desktop.png', 'travels-top--desktop'],
      ['stills/travels-top--phone.png', 'travels-top--phone'],
      ['stills/travels-stamps--desktop.png', 'stamps--desktop'],
      ['stills/footer--desktop.png', 'footer--desktop'],
    ],
    loops: [
      ['loops/opening--desktop.mp4', 'opening--desktop', { once: true, from: SMOOTH }],
      ['loops/chapter--desktop.mp4', 'chapter--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/travels-scroll--phone.mp4', 'travels-scroll--phone', { from: SMOOTH, cleanLoop: true }],
    ],
  },
  wedding: {
    dir: 'wedding',
    stills: [
      ['stills/hero--desktop.png', 'hero--desktop'],
      ['stills/hero--phone.png', 'hero--phone'],
      ['stills/began--desktop.png', 'began--desktop'],
      ['stills/began--phone.png', 'began--phone'],
      // The travel section down to the end of the aerial photograph of Miraflores
      ['stills/lima--desktop.png', 'lima--desktop', { crop: { left: 0, top: 0, width: 2752, height: 1860 } }],
      ['stills/save--desktop.png', 'save--desktop'],
      ['stills/save--phone.png', 'save--phone'],
      ['stills/rsvp--phone.png', 'rsvp--phone'],
      ['stills/thanks--desktop.png', 'thanks--desktop'],
    ],
    loops: [
      ['loops/opening--desktop.mp4', 'opening--desktop', { once: true }],
      ['loops/itinerary--desktop.mp4', 'itinerary--desktop', { from: SMOOTH, cleanLoop: true }],
      ['loops/home-scroll--phone.mp4', 'home-scroll--phone', { from: SMOOTH, cleanLoop: true }],
    ],
  },
};
