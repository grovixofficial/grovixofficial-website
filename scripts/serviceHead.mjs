// The <head> of one service page: title, description, link previews and
// structured data. Used by the build (prerender.mjs) and by the dev server
// (vite.config.js), so both show the same thing.
import { SITE_URL } from '../site.config.js';
import { servicePath } from '../src/config/services.js';

const MARKER = '<!--service-head-->';

const attr = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const schema = (service, url) => ({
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
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: service.name, item: url },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: service.faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ],
});

export const fillServiceHead = (html, service) => {
  if (!html.includes(MARKER)) throw new Error(`service.html: ${MARKER} not found`);
  const url = `${SITE_URL}${servicePath(service.slug)}`;
  const title = attr(service.title);
  const description = attr(service.description);
  const head = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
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
    <script type="application/ld+json">${JSON.stringify(schema(service, url)).replaceAll('<', '\\u003c')}</script>`;
  // A function, so a "$" in the text is never read as a replacement pattern.
  return html.replace(MARKER, () => head);
};
