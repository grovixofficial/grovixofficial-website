import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import './fonts.js'
import './index.css'
import GuidePage from './pages/GuidePage.jsx'
import GuidesPage from './pages/GuidesPage.jsx'
import { GUIDE_BODIES } from './config/guideBodies.js'
import { GUIDES_PATH, findGuide } from './config/guides.js'

// The entry of the guides (guide.html). As on the service pages, the build has
// already written the page's HTML and React only takes it over.
const path = window.location.pathname.replace(/\/$|\.html$/g, '')
const guide = findGuide(path)
const container = document.getElementById('root')

if (guide || path === GUIDES_PATH) {
  const page = <StrictMode>{guide ? <GuidePage guide={guide} body={GUIDE_BODIES[guide.slug]} /> : <GuidesPage />}</StrictMode>
  if (container.hasChildNodes()) hydrateRoot(container, page)
  else createRoot(container).render(page)
}
