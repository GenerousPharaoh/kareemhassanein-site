import type { MetadataRoute } from 'next';
import { CASES } from '@/content/cases';
import { NOTES } from '@/content/notes';
import { SITE } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/work', '/services', '/clinics', '/firms', '/pricing', '/about', '/notes', '/book', '/look', '/ai', '/privacy'];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : 0.8 })),
    ...CASES.map((c) => ({ url: `${SITE.url}/work/${c.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...NOTES.map((n) => ({ url: `${SITE.url}/notes/${n.slug}`, changeFrequency: 'yearly' as const, priority: 0.6 })),
  ];
}
