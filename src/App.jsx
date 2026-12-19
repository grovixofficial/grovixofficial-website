import React from 'react';
import LandingPage from './pages/LandingPage';

// The home page. The service pages are separate HTML files with their own
// entry (src/service-main.jsx), so there is no router: any other path shown
// here gets its address put back to "/".
if (typeof window !== 'undefined' && window.location.pathname !== '/') {
  window.history.replaceState(null, '', '/');
}

const App = () => <LandingPage />;

export default App;
