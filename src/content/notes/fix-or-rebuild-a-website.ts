import type { Note } from './types';

export const fixOrRebuild: Note = {
  slug: 'fix-or-rebuild-a-website',
  title: 'Should you fix your website or rebuild it?',
  summary: 'I helped a shop owner improve his existing store and rebuilt a law firm’s website. Here’s how I decide how much to change and what to keep.',
  audience: 'For owners considering a redesign',
  month: '2026-12',
  monthLabel: 'December 2026',
  published: '2026-12-18',
  cases: ['techniques-combat', 'tax-relief-counsel'],
  related: [
    { href: '/services#websites', label: 'Websites and online stores' },
    { href: '/pricing#problem-first', label: 'Compare projects and prices' },
    { href: '/look', label: 'Check a page on your site' },
  ],
  invitation: 'Show me what a customer is trying to do on your site and where they get stuck.',
  body: [
    {
      type: 'p',
      text: 'A shopper picks a size, adds a pair of gloves to the cart and finds a different size there. How much of the store would you change to fix that?',
    },
    {
      type: 'p',
      text: 'At [Techniques Combat](/work/techniques-combat#case-shipped), I traced it to the app that bundles products together. As it loaded, it reset the size the shopper had chosen. I changed how the selection carried through and checked the result in test carts. The owner could keep selling on the same Shopify store.',
    },
    { type: 'h2', id: 'one-customer', text: 'Follow one customer’s task' },
    {
      type: 'p',
      text: 'Pick something a customer recently had trouble doing. Start where they started. If they opened a link to a particular product on their phone, try that link on a phone. Going through the homepage can take you to the same product with different options already selected.',
    },
    {
      type: 'p',
      text: 'Follow that choice through to the place where your team picks it up. For a shop, does the order show the size the customer chose? For a service business, did the request reach the person who can answer it?',
    },
    {
      type: 'p',
      text: 'Then try a second product or service. If the problem only appears on products sold as a bundle, you have a useful clue about where to look. If customers keep calling to ask which product to choose, there’s an earlier decision to work on.',
    },
    { type: 'h2', id: 'redesign', text: 'When a redesign earns its keep' },
    {
      type: 'p',
      text: 'There was also a creative opportunity at the store. The owner had footage of the gear in use. I helped turn it into a film people can shop from, so when they see a pair of gloves they like, they can go straight to that product.',
    },
    {
      type: 'p',
      text: 'Those two changes had different purposes. I could check the size fix in a cart. To judge the film as a sales tool, I’d want to see how many people went from a product in the film to its page, added it to a cart and completed an order.',
    },
    { type: 'h2', id: 'rebuild', text: 'When the whole site needs to work differently' },
    {
      type: 'p',
      text: 'Someone visiting [Tax Relief Counsel](/work/tax-relief-counsel) may be holding an IRS letter. They know the number printed on it. They may have no idea which area of tax law it falls under.',
    },
    {
      type: 'p',
      text: 'I built a way to look up that number, read what the notice means and request a consultation. The firm needed to screen those requests and receive them in the system it already used. Its ads had been counting clicks on the consultation button as leads.',
    },
    {
      type: 'p',
      text: 'Here the changes extended from how people found an answer to how the firm received and counted an enquiry. That gave me a reason to design the pages, tools and intake together.',
    },
    { type: 'h2', id: 'keep', text: 'What needs to keep working?' },
    {
      type: 'p',
      text: 'Imagine a client forwarding an article you sent them last year. The link in that email still points to the old address. For the law firm, I checked redirects for 120 existing addresses before launch so those links would take readers to the right pages.',
    },
    {
      type: 'p',
      text: 'Before asking anyone for a quote, put three things side by side.',
    },
    {
      type: 'ul',
      items: [
        'An example of something a customer struggled to do.',
        'Something you’d like them to be able to do for the first time.',
        'A page, feature or way of working that earns its place today.',
      ],
    },
    {
      type: 'callout',
      label: 'A question to ask about the quote',
      text: 'If we kept the current site and changed just this part, what would still get in the customer’s way?',
    },
  ],
};
