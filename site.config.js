// The one place the public address of the site lives. The canonical tag,
// Open Graph tags, structured data, robots.txt, sitemap.xml and llms.txt are
// all built from it, so when the site moves to its own domain only this line
// changes. No trailing slash.
export const SITE_URL = 'https://grovixtech.vercel.app';

// Contact details. The page, the structured data in index.html and llms.txt
// all read them from here, so a change is made once.
export const CONTACT = {
  email: 'grovixoffical@gmail.com',
  // As printed on the page, and as a phone dials it.
  phone: '+91 98750 03040',
  phoneDial: '+919875003040',
};

// The day the home page's words last changed, for its structured data and
// sitemap.xml. The service pages keep theirs in src/config/services.js.
export const HOME_UPDATED = '2026-12-24';
