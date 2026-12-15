import { SITE } from '@/content/site';
import { UPDATED } from '@/content/updated';

type Section = '/notes' | '/work';

function StructuredData({ data }: { data: object }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

type Collection = {
  path: Section;
  name: string;
  items: readonly ({ slug: string; name: string } | { slug: string; title: string })[];
};

export function CollectionData({ path, name, items }: Collection) {
  const url = SITE.url + path;
  return <StructuredData data={{
    '@type': 'CollectionPage',
    url, name,
    isPartOf: { '@id': SITE.url + '/#website' },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem', position: i + 1, name: 'name' in item ? item.name : item.title, url: url + '/' + item.slug,
      })),
    },
  }} />;
}

/** The About page as the profile of the person named in the layout's graph. */
export function ProfileData({ path }: { path: string }) {
  return <StructuredData data={{
    '@type': 'ProfilePage',
    url: SITE.url + path,
    dateModified: UPDATED[path],
    inLanguage: 'en-CA',
    isPartOf: { '@id': SITE.url + '/#website' },
    mainEntity: { '@id': SITE.personId },
  }} />;
}

type Article = {
  section: Section;
  slug: string;
  title: string;
  description: string;
  image: string;
  published?: string;
};

// Authorship here refers to the article on the portfolio, including for work on existing sites.
export function ArticleData({ section, slug, title, description, image, published }: Article) {
  const parent = SITE.url + section;
  const url = parent + '/' + slug;
  return <StructuredData data={{ '@graph': [
    {
      '@type': 'Article',
      headline: title,
      description,
      datePublished: published,
      dateModified: UPDATED[section + '/' + slug],
      inLanguage: 'en-CA',
      image: SITE.url + image,
      mainEntityOfPage: url,
      isPartOf: { '@type': 'CollectionPage', url: parent },
      author: { '@id': SITE.personId },
      publisher: { '@id': SITE.orgId },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url + '/' },
        { '@type': 'ListItem', position: 2, name: section === '/work' ? 'Case studies' : 'Notes', item: parent },
        { '@type': 'ListItem', position: 3, name: title, item: url },
      ],
    },
  ] }} />;
}
