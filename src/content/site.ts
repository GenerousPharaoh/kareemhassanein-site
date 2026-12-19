// One place for the name, contact details and booking links, so a new name or
// booking tool later is a change here, not a rebuild.
export const SITE = {
  name: 'Kareem Hassanein',
  descriptor: 'Web design & digital marketing',
  description: 'I design and build websites, stores and apps in Burlington, Ontario. I also manage SEO, AI search and Google Ads for businesses in Canada and the US.',
  url: 'https://www.khassanein.bio',
  email: 'kareem.hassanein@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kareemhassanein',
  location: 'Burlington, Ontario',
  reply: 'Replies within one business day',
  // Swap for the Cal.com link once it exists; every booking button reads this.
  bookingHref: '/book',
  // Shared with kinetikarephysio.com so search engines connect the physiotherapist and the digital work.
  personId: 'https://www.kinetikarephysio.com/#person',
  orgId: 'https://www.khassanein.bio/#practice',
} as const;

// Keep the bar, menu and footer in the same order on every page.
export const NAV = [
  { href: '/services', label: 'Services' },
  { href: '/work', label: 'Case studies' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
] as const;

export const PRIMARY = [{ href: '/', label: 'Home' }, ...NAV] as const;
export const MORE = [
  { href: '/notes', label: 'Notes' },
  { href: '/ai', label: 'How I use AI' },
  { href: '/look', label: 'First look' },
] as const;

export const STORE_SCOPE = 'Shopify store improvements';
export const STORE_INTRO = 'I helped the owner update product pages, speed up the homepage and check ad tracking on his existing Shopify store.';

// Only the navigation labels belong in the client header, never the media catalogue.
export const FEATURED = [
  { slug: 'kinetikare', name: 'KinetiKare', detail: 'Physiotherapy · Burlington' },
  { slug: 'techniques-combat', name: 'Techniques Combat', detail: STORE_SCOPE },
  { slug: 'tax-relief-counsel', name: 'Tax Relief Counsel', detail: 'Tax law firm · Washington, D.C.' },
  { slug: 'folio', name: 'Folio', detail: 'Private web app' },
] as const;
