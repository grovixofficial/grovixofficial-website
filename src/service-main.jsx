import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import './fonts.js'
import './index.css'
import ServicePage from './pages/ServicePage.jsx'
import { findService } from './config/services.js'

// The entry of the service pages (service.html). The build writes each page's
// full HTML, so here React only takes over the markup that is already on
// screen. In development #root is empty and the page renders from scratch.
const service = findService(window.location.pathname.replace(/^\/|\/$|\.html$/g, ''))
const container = document.getElementById('root')

if (service) {
  const page = (
    <StrictMode>
      <ServicePage service={service} />
    </StrictMode>
  )
  if (container.hasChildNodes()) hydrateRoot(container, page)
  else createRoot(container).render(page)
}
