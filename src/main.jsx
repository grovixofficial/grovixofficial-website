import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import './fonts.js'
import './index.css'
import App from './App.jsx'

// The build writes the page's HTML into #root (scripts/prerender.mjs) and React
// takes over that markup. In development #root is empty and the page renders
// from scratch. The dark cover over the static copy (see the inline style in
// index.html) is lifted by LandingPage once the opening sequence is in place.
const container = document.getElementById('root')
const page = (
  <StrictMode>
    <App />
  </StrictMode>
)
if (container.hasChildNodes()) hydrateRoot(container, page)
else createRoot(container).render(page)
