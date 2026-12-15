import type { MetadataRoute } from 'next';
import { CASES } from '@/content/cases';
import { NOTES } from '@/content/notes';
import { SITE } from '@/content/site';
import { UPDATED } from '@/content/updated';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/', '/work', '/services', '/pricing', '/about', '/notes', '/book', '/look', '/ai', '/privacy',
    ...CASES.map((c) => `/work/${c.slug}`),
    ...NOTES.map((n) => `/notes/${n.slug}`),
  ];
  return paths.map((path) => {
    // A new page without a date fails the build instead of going out undated.
    if (!UPDATED[path]) throw new Error(`Add ${path} to src/content/updated.ts`);
    return { url: path === '/' ? SITE.url : SITE.url + path, lastModified: UPDATED[path] };
  });
}
