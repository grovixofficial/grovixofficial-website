import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import LandingPage from './pages/LandingPage';
import ServicePage from './pages/ServicePage';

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
