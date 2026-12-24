// Build step 3 of 3 (see "build" in package.json).
//
// The site is a client-rendered React app, so the HTML Vite writes has an
// empty <div id="root">. Search engines can run the JavaScript, but most AI
// crawlers and link previewers cannot, and would see no content at all.
//
// This script renders every page once in Node and writes the result to dist:
//   index.html     The home page. React takes over this markup in the
//                  browser (see src/main.jsx). Its styles are written into
//                  the page, which saves a round trip before the first paint.
//   <slug>.html    One per service in src/config/services.js, made from
//                  service.html. Here React takes over the same markup, so
//                  the page is readable before any script has loaded.
//   guides.html and guides/<slug>.html
//                  The same, from guide.html and src/config/guides.js.
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { SERVICES } from '../src/config/services.js';
import { GUIDES, GUIDES_PATH, guidePath } from '../src/config/guides.js';
import { fillGuideHead, fillGuidesIndexHead, fillServiceHead } from './pageHead.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = (file) => path.join(root, 'dist', file);
const serverEntry = path.join(root, 'dist-ssr', 'entry-server.js');
const { renderGuide, renderGuidesIndex, renderHome, renderService } = await import(pathToFileURL(serverEntry).href);

const EMPTY = '<div id="root"></div>';

const writePage = async (file, html, markup, open) => {
  if (!html.includes(EMPTY)) throw new Error(`prerender: ${EMPTY} not found for ${file}`);
  if (!markup.includes('<h1')) throw new Error(`prerender: ${file} has no <h1>`);
  await writeFile(dist(file), html.replace(EMPTY, () => `${open}${markup}</div>`));
  const words = markup.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  console.log(`prerender: ${file}, ${Math.round(markup.length / 1024)} kB, ${words} words`);
};

const inlineStyles = async (html) => {
  const links = [...html.matchAll(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/g)];
  if (!links.length) throw new Error('prerender: no stylesheet found in index.html');
  let out = html;
  for (const [tag, file] of links) {
    const css = await readFile(dist(file), 'utf8');
    out = out.replace(tag, () => `<style>${css}</style>`);
  }
  return out;
};

await writePage('index.html', await inlineStyles(await readFile(dist('index.html'), 'utf8')), renderHome(), '<div id="root" data-prerendered>');

const template = await readFile(dist('service.html'), 'utf8');
for (const service of SERVICES) {
  await writePage(`${service.slug}.html`, fillServiceHead(template, service), renderService(service), '<div id="root">');
}

const guideTemplate = await readFile(dist('guide.html'), 'utf8');
await mkdir(dist(GUIDES_PATH), { recursive: true });
await writePage(`${GUIDES_PATH}.html`, fillGuidesIndexHead(guideTemplate), renderGuidesIndex(), '<div id="root">');
for (const guide of GUIDES) {
  await writePage(`${guidePath(guide.slug)}.html`, fillGuideHead(guideTemplate, guide), renderGuide(guide), '<div id="root">');
}

await rm(dist('service.html'));
await rm(dist('guide.html'));
await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true });
