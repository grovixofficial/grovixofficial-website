// The <head> of one service page or guide: title, description, link previews and
// structured data. Used by the build (prerender.mjs) and by the dev server
// (vite.config.js), so both show the same thing.
import { SITE_URL } from '../site.config.js';
import { GUIDE_BODIES } from '../src/config/guideBodies.js';
import { GUIDES, GUIDES_INDEX, GUIDES_PATH, guidePath } from '../src/config/guides.js';
import { servicePath } from '../src/config/services.js';

const MARKER = '<!--service-head-->';

const attr = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const serviceSchema = (service, url) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: service.title,
      description: service.description,
      inLanguage: 'en',
      dateModified: service.updated,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${url}#service` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: service.name,
      serviceType: service.name,
      description: service.answer,
      url,
      audience: { '@type': 'BusinessAudience', audienceType: 'Small and medium-sized businesses' },
      provider: {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Grovix',
        url: `${SITE_URL}/`,
      },
    },
    breadcrumb(url, [[service.name, url]]),
    faqPage(url, service.faqs),
  ],
});

// The breadcrumb of a page: `trail` is [name, address] pairs, home excluded.
const breadcrumb = (url, trail) => ({
  '@type': 'BreadcrumbList',
  '@id': `${url}#breadcrumb`,
  itemListElement: [['Home', `${SITE_URL}/`], ...trail].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});

const faqPage = (url, faqs) => ({
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  mainEntity: faqs.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

const GROVIX = { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Grovix', url: `${SITE_URL}/` };
const GUIDES_URL = `${SITE_URL}${GUIDES_PATH}`;

const guideSchema = (guide, url) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: guide.title,
      description: guide.description,
      image: `${SITE_URL}/og-image.png`,
      inLanguage: 'en',
      datePublished: guide.published,
      dateModified: guide.updated,
      author: GROVIX,
      publisher: GROVIX,
      mainEntityOfPage: url,
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
    breadcrumb(url, [[GUIDES_INDEX.name, GUIDES_URL], [guide.name, url]]),
    faqPage(url, GUIDE_BODIES[guide.slug].faqs),
  ],
});

const guidesIndexSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${GUIDES_URL}#webpage`,
      url: GUIDES_URL,
      name: GUIDES_INDEX.title,
      description: GUIDES_INDEX.description,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: GUIDES.map((guide, i) => ({ '@type': 'ListItem', position: i + 1, name: guide.name, url: `${SITE_URL}${guidePath(guide.slug)}` })),
      },
    },
    breadcrumb(GUIDES_URL, [[GUIDES_INDEX.name, GUIDES_URL]]),
  ],
};

// `page` has the title and description; `path` is its address on the site.
const fillHead = (html, page, path, type, schema) => {
  if (!html.includes(MARKER)) throw new Error(`prerender: ${MARKER} not found in the template`);
  const url = `${SITE_URL}${path}`;
  const title = attr(page.title);
  const description = attr(page.description);
  const head = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:site_name" content="Grovix" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:image" content="${SITE_URL}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Grovix: AI that takes manual work off your team." />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${SITE_URL}/og-image.png" />
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`;
  // A function, so a "$" in the text is never read as a replacement pattern.
  return html.replace(MARKER, () => head);
};

export const fillServiceHead = (html, service) => {
  const path = servicePath(service.slug);
  return fillHead(html, service, path, 'website', serviceSchema(service, `${SITE_URL}${path}`));
};

export const fillGuideHead = (html, guide) => {
  const path = guidePath(guide.slug);
  return fillHead(html, guide, path, 'article', guideSchema(guide, `${SITE_URL}${path}`));
};

export const fillGuidesIndexHead = (html) => fillHead(html, GUIDES_INDEX, GUIDES_PATH, 'website', guidesIndexSchema);
