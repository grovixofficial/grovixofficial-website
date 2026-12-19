// Build step 3 of 3 (see "build" in package.json).
//
// The site is a client-rendered React app, so the HTML Vite writes has an
// empty <div id="root">. Search engines can run the JavaScript, but most AI
// crawlers and link previewers cannot, and would see no content at all.
//
// This script renders every page once in Node and writes the result to dist:
//   index.html     The home page. In the browser the app mounts from scratch
//                  and replaces this markup (see src/main.jsx), so nothing
//                  about the live page changes; the static copy is there for
//                  readers that never run the script.
//   <slug>.html    One per service in src/config/services.js, made from
//                  service.html. Here React takes over the same markup, so
//                  the page is readable before any script has loaded.
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { SERVICES } from '../src/config/services.js';
import { fillServiceHead } from './serviceHead.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = (file) => path.join(root, 'dist', file);
const serverEntry = path.join(root, 'dist-ssr', 'entry-server.js');
const { renderHome, renderService } = await import(pathToFileURL(serverEntry).href);

const EMPTY = '<div id="root"></div>';

const writePage = async (file, html, markup, open) => {
  if (!html.includes(EMPTY)) throw new Error(`prerender: ${EMPTY} not found for ${file}`);
  if (!markup.includes('<h1')) throw new Error(`prerender: ${file} has no <h1>`);
  await writeFile(dist(file), html.replace(EMPTY, () => `${open}${markup}</div>`));
  const words = markup.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  console.log(`prerender: ${file}, ${Math.round(markup.length / 1024)} kB, ${words} words`);
};

await writePage('index.html', await readFile(dist('index.html'), 'utf8'), renderHome(), '<div id="root" data-prerendered>');

const template = await readFile(dist('service.html'), 'utf8');
for (const service of SERVICES) {
  await writePage(`${service.slug}.html`, fillServiceHead(template, service), renderService(service), '<div id="root">');
}

await rm(dist('service.html'));
await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true });
