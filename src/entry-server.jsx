import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import GuidePage from './pages/GuidePage';
import GuidesPage from './pages/GuidesPage';
import LandingPage from './pages/LandingPage';
import ServicePage from './pages/ServicePage';
import { GUIDE_BODIES } from './config/guideBodies';

// Used only at build time by scripts/prerender.mjs: the pages as plain HTML,
// so crawlers that do not run JavaScript still get the content.
export const renderHome = () =>
  renderToString(
    <StrictMode>
      <LandingPage />
    </StrictMode>
  );

export const renderService = (service) =>
  renderToString(
    <StrictMode>
      <ServicePage service={service} />
    </StrictMode>
  );

export const renderGuide = (guide) =>
  renderToString(
    <StrictMode>
      <GuidePage guide={guide} body={GUIDE_BODIES[guide.slug]} />
    </StrictMode>
  );

export const renderGuidesIndex = () =>
  renderToString(
    <StrictMode>
      <GuidesPage />
    </StrictMode>
  );
