// Build step 3 of 3 (see "build" in package.json).
//
// The site is a client-rendered React app, so the HTML Vite writes has an
// empty <div id="root">. Search engines can run the JavaScript, but most AI
// crawlers and link previewers cannot, and would see no content at all.
//
// This script renders the page once in Node and writes the result into
// dist/index.html. In the browser the app still mounts from scratch and
// replaces that markup (see src/main.jsx), so nothing about the live page
// changes; the static copy is there for readers that never run the script.
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'dist', 'index.html');
const serverEntry = path.join(root, 'dist-ssr', 'entry-server.js');

const { render } = await import(pathToFileURL(serverEntry).href);
const markup = render();

const html = await readFile(htmlPath, 'utf8');
const empty = '<div id="root"></div>';
if (!html.includes(empty)) throw new Error(`prerender: ${empty} not found in dist/index.html`);
if (!markup.includes('<h1')) throw new Error('prerender: the rendered page has no <h1>');

await writeFile(htmlPath, html.replace(empty, `<div id="root" data-prerendered>${markup}</div>`));
await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true });

const words = markup.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
console.log(`prerender: wrote ${Math.round(markup.length / 1024)} kB of HTML (${words} words) into dist/index.html`);
