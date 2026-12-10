import React from 'react';
import LandingPage from './pages/LandingPage';

// One page, so no router: any other path is shown as the home page, with
// the address put back to "/" (what the catch-all route used to do).
if (typeof window !== 'undefined' && window.location.pathname !== '/') {
  window.history.replaceState(null, '', '/');
}

const App = () => <LandingPage />;

export default App;
