import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Opening intro: "before · manual chaos → after · systems".
 * A messy line scribbles in, passes through the < > node, comes out as a clean
 * blue system line, the grovix. wordmark lands, then the intro slides away.
 *
 * Wide screens get the landscape drawing; phones (and any tall screen) get a
 * portrait version so text and lines stay readable.
 * Plays once per browser session, like the previous intro.
 */

const SESSION_KEY = 'grovix_intro_seen';
const SHOW_INTRO_ALWAYS = false;

// Scribble points in a unit box: u = progress toward the node (0 → 1),
// v = sideways wobble (0 → 1). The last point always lands on the node.
const CHAOS_POINTS = [
  [0.0, 0.55], [0.06, 0.36], [0.13, 0.46], [0.21, 0.62], [0.28, 0.5],
  [0.29, 0.24], [0.23, 0.08], [0.19, 0.32], [0.13, 0.72], [0.2, 0.86],
  [0.3, 0.7], [0.39, 0.22], [0.43, 0.04], [0.47, 0.22], [0.41, 0.66],
  [0.31, 0.97], [0.36, 0.9], [0.5, 0.55], [0.61, 0.26], [0.55, 0.1],
  [0.67, 0.3], [0.75, 0.6], [0.82, 0.64], [0.8, 0.3], [0.69, 0.2],
  [0.9, 0.26], [0.97, 0.62], [0.87, 0.7], [0.8, 0.48], [0.9, 0.36],
  [1.0, 0.5],
];

// Smooth curve through points (Catmull-Rom → cubic Bézier).
const smoothPath = (pts) => {
  const f = (n) => Math.round(n * 10) / 10;
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
};

const LAYOUTS = {
  landscape: {
    w: 1000,
    h: 570,
    panels: [
      { x: 0, y: 0, width: 500, height: 570, fill: 'rgb(var(--sunken))' },
      { x: 500, y: 0, width: 500, height: 570, fill: 'rgb(var(--surface))' },
    ],
    divider: { x1: 500, y1: 0, x2: 500, y2: 570 },
    dash: '9 9',
    node: { cx: 500, cy: 270, r: 22 },
    chaos: smoothPath(CHAOS_POINTS.map(([u, v]) => [40 + u * 438, 150 + v * 240])),
    chaosWidth: 3.5,
    system: 'M 522 270 H 645 Q 660 270 660 255 V 183 Q 660 168 675 168 H 1000',
    systemWidth: 7,
    dots: [
      { cx: 660, cy: 220, r: 8 },
      { cx: 822, cy: 168, r: 9 },
    ],
    beforeLabel: { x: 54, y: 72, size: 22, anchor: 'start', text: 'before · manual chaos' },
    afterLabel: { x: 946, y: 72, size: 22, anchor: 'end', text: 'after · systems →' },
    siteLabel: { x: 54, y: 510, size: 22 },
    word: { x: 548, y: 505, size: 128, length: 390 },
    wordDot: { cx: 954, cy: 494, r: 13 },
  },
  portrait: {
    w: 360,
    h: 620,
    panels: [
      { x: 0, y: 0, width: 360, height: 300, fill: 'rgb(var(--sunken))' },
      { x: 0, y: 300, width: 360, height: 320, fill: 'rgb(var(--surface))' },
    ],
    divider: { x1: 0, y1: 300, x2: 360, y2: 300 },
    dash: '6 6',
    node: { cx: 180, cy: 300, r: 20 },
    chaos: smoothPath(CHAOS_POINTS.map(([u, v]) => [40 + v * 280, 62 + u * 218])),
    chaosWidth: 2.4,
    system: 'M 180 320 V 365 Q 180 380 195 380 H 297 Q 312 380 312 395 V 620',
    systemWidth: 5,
    dots: [
      { cx: 246, cy: 380, r: 6.5 },
      { cx: 312, cy: 478, r: 7 },
    ],
    beforeLabel: { x: 22, y: 38, size: 13, anchor: 'start', text: 'before · manual chaos' },
    afterLabel: { x: 22, y: 342, size: 13, anchor: 'start', text: 'after · systems ↓' },
    siteLabel: { x: 22, y: 598, size: 13 },
    word: { x: 20, y: 560, size: 74, length: 226 },
    wordDot: { cx: 256, cy: 553, r: 8 },
  },
};

// Fit the drawing inside the current screen (uses innerHeight, which tracks
// the visible area on phones better than CSS vh).
const measure = () => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const portrait = vw < 768 || vw / vh < 1.1;
  const L = portrait ? LAYOUTS.portrait : LAYOUTS.landscape;
  const maxW = vw - (portrait ? 24 : 64);
  const maxH = vh - (portrait ? 96 : 120);
  const width = Math.max(200, Math.min(maxW, maxH * (L.w / L.h), portrait ? 520 : 1280));
  return { portrait, width, height: width * (L.h / L.w) };
};

const shouldPlay = () => {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    if (!SHOW_INTRO_ALWAYS && sessionStorage.getItem(SESSION_KEY)) return false;
  } catch {
    /* storage blocked: just play it */
  }
  return true;
};

const markSeen = () => {
  try {
    sessionStorage.setItem(SESSION_KEY, 'true');
  } catch {
    /* ignore */
  }
};

// Block page scrolling while the intro is on screen.
const lockScroll = () => {
  const html = document.documentElement;
  const prev = html.style.overflow;
  html.style.overflow = 'hidden';
  const block = (e) => e.preventDefault();
  window.addEventListener('wheel', block, { passive: false, capture: true });
  window.addEventListener('touchmove', block, { passive: false, capture: true });
  return () => {
    html.style.overflow = prev;
    window.removeEventListener('wheel', block, { capture: true });
    window.removeEventListener('touchmove', block, { capture: true });
  };
};

const ChaosIntro = ({ onComplete }) => {
  const [active, setActive] = useState(shouldPlay);
  const [size, setSize] = useState(() => (typeof window !== 'undefined' ? measure() : null));
  const overlayRef = useRef(null);
  const svgRef = useRef(null);
  const tlRef = useRef(null);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    markSeen();
    window.scrollTo(0, 0);
    setActive(false);
    onCompleteRef.current?.();
  };

  // Not playing (already seen / reduced motion): tell the page right away.
  useLayoutEffect(() => {
    if (!active && !finishedRef.current) {
      finishedRef.current = true;
      onCompleteRef.current?.();
    }
  }, [active]);

  // Keep the drawing fitted on rotate / resize.
  useLayoutEffect(() => {
    if (!active) return undefined;
    const onResize = () => setSize(measure());
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [active]);

  useLayoutEffect(() => {
    if (!active) return undefined;
    const unlock = lockScroll();
    window.scrollTo(0, 0);
    return unlock;
  }, [active]);

  const portrait = size?.portrait;

  useLayoutEffect(() => {
    if (!active || !svgRef.current) return undefined;
    const svg = svgRef.current;
    let cancelled = false;

    const ctx = gsap.context(() => {
      const q = (sel) => svg.querySelector(sel);
      const chaos = q('.ci-chaos');
      const system = q('.ci-system');
      const packet = q('.ci-packet');
      const chaosLen = chaos.getTotalLength();
      const systemLen = system.getTotalLength();

      // Hidden starting state, applied before first paint.
      gsap.set(chaos, { strokeDasharray: chaosLen, strokeDashoffset: chaosLen });
      gsap.set(system, { strokeDasharray: systemLen, strokeDashoffset: systemLen });
      gsap.set('.ci-label', { opacity: 0, y: 10 });
      gsap.set('.ci-divider', { opacity: 0 });
      gsap.set('.ci-card', { opacity: 0, scale: 0.96, transformOrigin: '50% 50%' });
      gsap.set('.ci-node', { scale: 0, transformOrigin: '50% 50%' });
      gsap.set('.ci-chev-l', { x: 6, opacity: 0 });
      gsap.set('.ci-chev-r', { x: -6, opacity: 0 });
      gsap.set('.ci-sys-dot', { scale: 0, transformOrigin: '50% 50%' });
      gsap.set('.ci-word', { y: 40, opacity: 0 });
      gsap.set('.ci-word-dot', { y: -70, opacity: 0 });
      gsap.set(packet, { opacity: 0 });
      gsap.set('.ci-skip', { opacity: 0 });

      const progress = { t: 0 };
      const movePacket = () => {
        const pt = system.getPointAtLength(progress.t * systemLen);
        packet.setAttribute('cx', pt.x);
        packet.setAttribute('cy', pt.y);
      };

      const tl = gsap.timeline({ paused: true, onComplete: finish });
      tlRef.current = tl;

      tl.to('.ci-card', { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, 0)
        .to('.ci-skip', { opacity: 1, duration: 0.3 }, 0.2)
        .to('.ci-divider', { opacity: 1, duration: 0.4 }, 0.2)
        .to('.ci-label-before', { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.25)
        // 1. Chaos scribbles itself in
        .to(chaos, { strokeDashoffset: 0, duration: 1.6, ease: 'power1.inOut' }, 0.4)
        // 2. The < > node pops in as the scribble reaches it
        .to('.ci-node', { scale: 1, duration: 0.45, ease: 'back.out(2)' }, '-=0.15')
        .to(['.ci-chev-l', '.ci-chev-r'], { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }, '-=0.22')
        .addLabel('system')
        // 3. Clean system line draws out of the node, a packet rides along it
        .to(system, { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut' }, 'system')
        .to('.ci-sys-dot', { scale: 1, duration: 0.35, stagger: 0.28, ease: 'back.out(2.5)' }, 'system+=0.4')
        .to('.ci-label-after', { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 'system+=0.15')
        .set(packet, { opacity: 1 }, 'system+=0.9')
        .fromTo(progress, { t: 0 }, { t: 1, duration: 1.4, ease: 'none', onUpdate: movePacket, immediateRender: false }, 'system+=0.9')
        // 4. Wordmark lands, then the blue dot drops into place
        .to('.ci-word', { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 'system+=0.6')
        .to('.ci-word-dot', { y: 0, opacity: 1, duration: 0.65, ease: 'bounce.out' }, '-=0.2')
        .to('.ci-label-site', { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '-=0.35')
        // 5. Short hold, then the intro slides up to reveal the site
        .to({}, { duration: 0.5 })
        .to('.ci-skip', { opacity: 0, duration: 0.2 })
        .to('.ci-card', { scale: 0.94, opacity: 0, duration: 0.45, ease: 'power2.in' }, '<')
        .to(overlayRef.current, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, '-=0.15');
    }, overlayRef);

    // Start once fonts are ready (max 1.2s wait) so the wordmark doesn't swap mid-animation.
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(() => {
      if (!cancelled) tlRef.current?.play();
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
    // Rebuild only when the layout switches between portrait and landscape.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, portrait]);

  const handleSkip = () => {
    const tl = tlRef.current;
    if (tl) tl.kill();
    gsap.to(overlayRef.current, { yPercent: -100, duration: 0.45, ease: 'power3.inOut', onComplete: finish });
  };

  if (!active || !size) return null;

  const L = portrait ? LAYOUTS.portrait : LAYOUTS.landscape;
  const chev = L.node.r * 0.32;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] bg-page flex items-center justify-center overflow-hidden select-none"
      style={{ touchAction: 'none' }}
      role="presentation"
    >
      <div
        className="ci-card rounded-2xl border border-line overflow-hidden bg-surface"
        style={{ width: size.width, height: size.height }}
      >
        <svg
          key={portrait ? 'portrait' : 'landscape'}
          ref={svgRef}
          viewBox={`0 0 ${L.w} ${L.h}`}
          width="100%"
          height="100%"
          className="block"
          role="img"
          aria-label="Grovix intro: a tangled line labelled manual chaos passes through Grovix and becomes a clean blue line labelled systems."
        >
          {L.panels.map((p, i) => (
            <rect key={i} {...p} />
          ))}

          <line
            className="ci-divider"
            {...L.divider}
            stroke="rgb(var(--muted) / 0.45)"
            strokeWidth={portrait ? 1.5 : 2}
            strokeDasharray={L.dash}
          />

          <text
            className="ci-label ci-label-before"
            x={L.beforeLabel.x}
            y={L.beforeLabel.y}
            textAnchor={L.beforeLabel.anchor}
            style={{ fontFamily: 'var(--font-mono)' }}
            fontSize={L.beforeLabel.size}
            fill="rgb(var(--muted))"
          >
            {L.beforeLabel.text}
          </text>
          <text
            className="ci-label ci-label-after"
            x={L.afterLabel.x}
            y={L.afterLabel.y}
            textAnchor={L.afterLabel.anchor}
            style={{ fontFamily: 'var(--font-mono)' }}
            fontSize={L.afterLabel.size}
            fill="rgb(var(--accent-ink))"
          >
            {L.afterLabel.text}
          </text>
          <text
            className="ci-label ci-label-site"
            x={L.siteLabel.x}
            y={L.siteLabel.y}
            style={{ fontFamily: 'var(--font-mono)' }}
            fontSize={L.siteLabel.size}
            fill="rgb(var(--muted))"
          >
            grovix.in
          </text>

          {/* Before: manual chaos */}
          <path
            className="ci-chaos"
            d={L.chaos}
            fill="none"
            stroke="rgb(var(--muted) / 0.7)"
            strokeWidth={L.chaosWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* After: clean system line */}
          <path
            className="ci-system"
            d={L.system}
            fill="none"
            stroke="rgb(var(--accent))"
            strokeWidth={L.systemWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {L.dots.map((d, i) => (
            <circle key={i} className="ci-sys-dot" {...d} fill="rgb(var(--accent))" />
          ))}
          <circle
            className="ci-packet"
            r={L.systemWidth * 0.8}
            cx={L.node.cx}
            cy={L.node.cy}
            fill="rgb(var(--surface))"
            stroke="rgb(var(--accent))"
            strokeWidth={L.systemWidth * 0.45}
          />

          {/* < > node */}
          <g className="ci-node">
            <circle
              cx={L.node.cx}
              cy={L.node.cy}
              r={L.node.r}
              fill="rgb(var(--page))"
              stroke="rgb(var(--ink))"
              strokeWidth={L.node.r * 0.16}
            />
            <polyline
              className="ci-chev-l"
              points={`${L.node.cx - chev * 0.35},${L.node.cy - chev} ${L.node.cx - chev * 1.35},${L.node.cy} ${L.node.cx - chev * 0.35},${L.node.cy + chev}`}
              fill="none"
              stroke="rgb(var(--ink))"
              strokeWidth={L.node.r * 0.13}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              className="ci-chev-r"
              points={`${L.node.cx + chev * 0.35},${L.node.cy - chev} ${L.node.cx + chev * 1.35},${L.node.cy} ${L.node.cx + chev * 0.35},${L.node.cy + chev}`}
              fill="none"
              stroke="rgb(var(--ink))"
              strokeWidth={L.node.r * 0.13}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* grovix. wordmark (textLength keeps the width fixed on every device) */}
          <text
            className="ci-word"
            x={L.word.x}
            y={L.word.y}
            textLength={L.word.length}
            lengthAdjust="spacingAndGlyphs"
            style={{ fontFamily: 'var(--font-display)' }}
            fontWeight="900"
            fontSize={L.word.size}
            letterSpacing="-0.04em"
            fill="rgb(var(--ink))"
          >
            grovix
          </text>
          <circle className="ci-word-dot" {...L.wordDot} fill="rgb(var(--accent))" />
        </svg>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="ci-skip absolute bottom-5 right-5 sm:bottom-8 sm:right-8 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface border border-line text-muted hover:text-ink text-[11px] font-mono tracking-wider transition-colors cursor-pointer"
        aria-label="Skip introduction animation"
      >
        SKIP INTRO <span className="text-accent-ink">&rarr;</span>
      </button>
    </div>
  );
};

export default ChaosIntro;
