// The page scrolls through Lenis (set up in LandingPage) when motion is
// allowed, and natively when it is not. These helpers cover both.

// Anchor targets stop this far below the top, clear of the fixed header.
export const HEADER_OFFSET = -72;

const smooth = () => (typeof window === 'undefined' ? null : window.__lenis);

export const scrollToTarget = (target, options) => {
  const lenis = smooth();
  if (lenis) lenis.scrollTo(target, options);
  return Boolean(lenis);
};

// Freeze the page behind a menu or dialog; returns the function that lets it
// go again. Safe to call the release more than once.
export const lockScroll = () => {
  const html = document.documentElement;
  const previous = html.style.overflow;
  html.style.overflow = 'hidden';
  smooth()?.stop();
  return () => {
    html.style.overflow = previous;
    smooth()?.start();
  };
};

export const unlockScroll = () => {
  document.documentElement.style.overflow = '';
  smooth()?.start();
};
