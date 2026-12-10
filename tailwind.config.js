/** @type {import('tailwindcss').Config} */

// Every colour is a CSS variable defined in src/index.css, so light and dark
// mode share one set of class names.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        // Used by the intro artwork between compact phone and `sm` widths.
        xs: '375px',
      },
      colors: {
        page: token('page'),
        sunken: token('sunken'),
        surface: token('surface'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        accent: token('accent'),
        'accent-hover': token('accent-hover'),
        'accent-ink': token('accent-ink'),
        'accent-soft': token('accent-soft'),
        'on-accent': token('on-accent'),
        danger: token('danger'),
      },
      fontFamily: {
        display: ['var(--font-display)'],
        heading: ['var(--font-display)'],
        sans: ['var(--font-sans)'],
        statement: ['var(--font-statement)'],
        hand: ['var(--font-hand)'],
        brand: ['var(--font-brand)'],
        mono: ['var(--font-mono)'],
        // Used only by the alternate intro (GrovixIntro.jsx), which the page does
        // not show. To bring it back, also import '@fontsource/bebas-neue' in
        // src/main.jsx so the font is there.
        condensed: ["'Bebas Neue'", 'Impact', 'sans-serif'],
      },
      maxWidth: {
        page: '1240px',
      },
    },
  },
  plugins: [],
};
