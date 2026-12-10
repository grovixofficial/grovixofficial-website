import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import LandingPage from './pages/LandingPage';

// Used only at build time by scripts/prerender.mjs: the page as plain HTML,
// so crawlers that do not run JavaScript still get the content.
export const render = () =>
  renderToString(
    <StrictMode>
      <LandingPage />
    </StrictMode>
  );
