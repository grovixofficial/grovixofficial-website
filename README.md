# Grovix Landing Page (Standalone)

Standalone extraction of the Grovix landing page website.

## Getting Started

Follow these steps to run the landing page locally:

### 1. Extract the Project
Extract the contents of `landing-page.zip` into a directory on your machine.

### 2. Open the Folder in Terminal
Open your terminal (PowerShell, Command Prompt, or bash) and navigate into the extracted folder:
```bash
cd landing-page
```

### 3. Install Dependencies
Install all required packages:
```bash
npm install
```

### 4. Start Development Server
Launch the Vite development server:
```bash
npm run dev
```

### 5. Open in Browser
Open the localhost URL displayed in the terminal (typically `http://localhost:5173`).
The landing page will load immediately with all sections, animations, video showcase, and custom styles intact.

---

## Production Build
To create an optimized production build:
```bash
npm run build
```
To preview the production build locally:
```bash
npm run preview
```

---

## Environment Variables
This standalone landing page does not require any backend API keys, secrets, or environment variables. All features and animations run client-side. See `.env.example` for details.

---

## Project Structure
```text
landing-page/
├── index.html              # Page shell: meta tags, structured data, #root
├── site.config.js          # Site address and contact details (one place for both)
├── vite.config.js          # Build: robots.txt, sitemap.xml, llms.txt, vendor chunk
├── tailwind.config.js      # Design tokens mapped to Tailwind class names
├── vercel.json             # Hosting: long cache for hashed assets, security headers
├── scripts/prerender.mjs   # Writes the page as static HTML into dist/index.html
└── src/
    ├── main.jsx            # Mounts the app, loads the fonts and index.css
    ├── App.jsx             # One page, no router
    ├── index.css           # List of the stylesheets below, in order
    ├── styles/             # One stylesheet per part of the page
    │   ├── tokens.css      #   colours, fonts, the three surfaces
    │   ├── base.css        #   element defaults
    │   ├── core.css        #   container, headlines, buttons, links
    │   ├── flow.css, work.css, menu.css, compare.css, contact.css, quotes.css
    │   ├── controls.css    #   logos, guide lines, button colours, fields
    │   └── global.css      #   keyframes, intro, skip link, reduced motion
    ├── config/
    │   ├── site.js         # Nav links, contact details, the contact button label
    │   └── sheetConfig.js  # Google Sheets endpoint for the contact form
    ├── lib/                # Small shared helpers (no React)
    │   ├── gsap.js         #   the animation library, set up once
    │   ├── media.js        #   named media queries (motion, pointer, breakpoints)
    │   ├── scroll.js       #   smooth-scroll helpers and the scroll lock
    │   └── dom.js          #   on(): add several listeners, get one remover
    ├── hooks/              # Shared React hooks
    │   ├── useActiveSection.js  # which section is in the middle of the screen
    │   ├── useScrollLock.js     # freeze the page behind a menu or dialog
    │   └── useEscapeKey.js      # close on Escape
    ├── pages/
    │   └── LandingPage.jsx # Puts the sections in order; page-wide scroll animation
    ├── components/
    │   ├── common/         # Reused everywhere
    │   │   ├── Section.jsx     # one colour block (surface, curve, spacing)
    │   │   ├── TalkButton.jsx  # the "Let's talk" button, in every spot it appears
    │   │   ├── Curve.jsx       # the hill between two blocks
    │   │   └── Wordmark.jsx    # the grovix logo text
    │   ├── sections/       # One file per section of the page, plus Header,
    │   │                   # MobileMenu, Footer and ContactModal
    │   ├── hero/           # The hero's pixel mark and desk scene
    │   └── intro/          # BrandIntro.jsx, the opening sequence
    ├── utils/submitToGoogleSheet.js
    └── assets/             # Images used by the page
```

Not used by the live page (kept from earlier versions): `src/components/landing/`,
`intro/ChaosIntro.jsx`, `intro/GrovixIntro.jsx` and a few files in
`components/common/`. They are not part of the build.
