import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted fonts (no third-party font requests). Timeless Sans, Timeless
// Grotesk and Caveat are declared in src/styles/fonts.css; Outfit is kept
// for the grovix wordmark only.
import '@fontsource-variable/outfit'
import '@fontsource-variable/jetbrains-mono'

import './index.css'
import App from './App.jsx'

// The build writes a static copy of the page into #root for crawlers that do
// not run JavaScript (scripts/prerender.mjs). createRoot replaces it with the
// live app; dropping the attribute lifts the dark cover that hides the static
// copy until then (see the inline style in index.html).
const container = document.getElementById('root')
container.removeAttribute('data-prerendered')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
