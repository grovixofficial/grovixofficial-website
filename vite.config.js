import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { CONTACT, HOME_UPDATED, SITE_URL } from './site.config.js'
import { SERVICES, findService, servicePath } from './src/config/services.js'
import { fillServiceHead } from './scripts/serviceHead.mjs'

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
  { path: '/', updated: HOME_UPDATED },
  ...SERVICES.map((service) => ({ path: servicePath(service.slug), updated: service.updated })),
]
  .map(
    (page) => `  <url>
    <loc>${SITE_URL}${page.path}</loc>
    <lastmod>${page.updated}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`

// Plain-text summary for AI assistants (llmstxt.org). Keep it in step with the
// copy on the page: it should say nothing the site does not say.
const llms = `# Grovix

> Grovix builds AI workflows, WhatsApp automation and custom ERP and CRM software for small and medium-sized businesses, connected to the tools they already use: Tally, SAP Business One (SAP B1), spreadsheets and email.

Website: ${SITE_URL}/
Email: ${CONTACT.email}
Phone: ${CONTACT.phone}

## Services

- AI Automation: document OCR, invoice extraction and email parsing.
- Business Automation: trigger-based workflows across spreadsheets, databases and accounts.
- WhatsApp Automation: order confirmations, dispatch tracking and payment reminders.
- AI Voice Agents: answer and make customer calls in English, Hindi and Gujarati.
- SAP Business One (SAP B1) Add-ons: add-on modules, custom reports and integrations for SAP B1.
- API and System Integration: Tally, payment gateways and SAP B1 kept in sync.
- Business Dashboards: sales, dispatches and stock in one live view.
- ERP and CRM Software: built around the client's pipeline, stock rules and ledgers.
- Custom Software, Web Applications and Mobile Applications.

## Service pages

${SERVICES.map((service) => `- [${service.name}](${SITE_URL}${servicePath(service.slug)}): ${service.answer}`).join('\n')}

## Selected work

- Neeta Engineering: manufacturing ERP with live inventory, delivery challans and GST invoicing. Built with React, Node.js, MongoDB and Gemini AI.
- BillGenie: cloud ERP for MSMEs with GST invoices, BOM manufacturing and double-entry ledgers. Built with React, Node.js, MongoDB and REST APIs.
- Logistics and Tally Prime bridge: dispatch, GST billing and accounts with a two-way sync to Tally Prime. Built with TypeScript, FastAPI, PostgreSQL and Tally XML.
- Invoice extraction and PO intake: AI reads vendor invoices and checks every line against its purchase order. Built with Python, FastAPI, document OCR and the SAP B1 API.
- Voice agent for customer calls: answers and makes customer calls in English, Hindi and Gujarati, and qualifies leads. Built with Python, Node.js, Gemini AI and OpenAI.

## How a project runs

1. Discover: understand the process, the users, the systems and the bottlenecks.
2. Design: define the workflow, the architecture and the user experience.
3. Build: develop the automation, software, integrations or AI system.
4. Deploy: launch, test and integrate into the real business environment.
5. Improve: monitor usage, fix issues and keep improving the system.

## Common questions

- Do we have to replace Tally or SAP Business One (SAP B1)? No. Grovix connects Tally and SAP B1 to automated workflows. Nothing gets ripped out.
- How does a project start? With a free 30-minute workflow review, before any code is written.
- Who will we work with? Directly with the engineers who design and build the system.
- What happens after launch? Grovix trains the staff, monitors the system and keeps adding features.
`

// Fills in %SITE_URL%, %SITE_HOST%, %HOME_UPDATED%, %EMAIL% and %PHONE% in index.html and writes the
// crawler files next to it.
const seoFiles = () => ({
  name: 'grovix-seo-files',
  transformIndexHtml: (html) =>
    html
      .replaceAll('%SITE_URL%', SITE_URL)
      .replaceAll('%SITE_HOST%', new URL(SITE_URL).host)
      .replaceAll('%HOME_UPDATED%', HOME_UPDATED)
      .replaceAll('%EMAIL%', CONTACT.email)
      .replaceAll('%PHONE%', CONTACT.phoneDial),
  generateBundle(options) {
    if (options.dir?.endsWith('dist-ssr')) return
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
    this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llms })
  },
})

// In development each service address shows service.html with that service's
// head, as the build does when it writes dist/<slug>.html.
const servicePages = () => ({
  name: 'grovix-service-pages',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const service = findService(req.url.split('?')[0].replace(/^\/|\/$/g, ''))
      if (service) {
        req.url = '/service.html'
      }
      next()
    })
  },
  transformIndexHtml: {
    order: 'pre',
    handler(html, ctx) {
      const service = findService((ctx.originalUrl || '').split('?')[0].replace(/^\/|\/$/g, ''))
      return service ? fillServiceHead(html, service) : html
    },
  },
})

// The Latin font files each page needs first start downloading with the page.
// Home opens on the grovix wordmark (Outfit), and its other faces arrive while
// that plays; preloading them too delays the first paint on phones. Service
// pages show their text at once, so there it is the headline (Bricolage
// Grotesque) and the body text (Geist).
const PRELOAD_HOME = /outfit-latin-wght-normal-[\w-]+\.woff2$/
const PRELOAD_SERVICE = /(bricolage-grotesque-latin-opsz-normal|geist-latin-wght-normal)-[\w-]+\.woff2$/
const preloadFonts = () => ({
  name: 'grovix-preload-fonts',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.bundle) return html
      const wanted = ctx.path.endsWith('service.html') ? PRELOAD_SERVICE : PRELOAD_HOME
      const tags = Object.keys(ctx.bundle)
        .filter((file) => wanted.test(file))
        .map((file) => `    <link rel="preload" href="/${file}" as="font" type="font/woff2" crossorigin />`)
      return tags.length ? html.replace('</head>', `${tags.join('\n')}\n  </head>`) : html
    },
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seoFiles(), servicePages(), preloadFonts()],
  build: {
    rolldownOptions: {
      // The home page, and the template the service pages are made from.
      input: { main: 'index.html', service: 'service.html' },
      output: {
        // The libraries go in a file of their own. They change far less often
        // than the site's code, so after an update returning visitors download
        // only the small site file and keep the libraries from their cache.
        codeSplitting: {
          groups: [{ name: 'vendor', test: /node_modules[\\/](react|react-dom|scheduler|gsap|@gsap|lenis)[\\/]/ }],
        },
      },
    },
  },
})
