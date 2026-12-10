// Media queries used across the page, named once.
export const MOTION = '(prefers-reduced-motion: no-preference)';
export const STILL = '(prefers-reduced-motion: reduce)';
// A mouse or trackpad: something that can hover and point precisely.
export const FINE = '(hover: hover) and (pointer: fine)';
export const FINE_MOTION = `${FINE} and ${MOTION}`;

// Tailwind's `md` and `lg` breakpoints.
export const MD_UP = '(min-width: 768px)';
export const LG_UP = '(min-width: 1024px)';

export const prefersStill = () => window.matchMedia(STILL).matches;
