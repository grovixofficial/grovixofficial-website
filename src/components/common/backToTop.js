import { gsap } from '../../lib/gsap';
import { prefersStill } from '../../lib/media';
import { scrollToTarget } from '../../lib/scroll';

/**
 * "Back to top" as a line transition:
 *   1. diagonal cobalt lines sweep in one after another from the link's side,
 *      their rounded heads staggered, until together they cover the screen
 *   2. under them the page goes to the top and "grovix." rises, as in the intro
 *   3. the lines carry on in the same direction, one by one, and the hero
 *      shows through behind them
 *
 * Everything is drawn in a fixed layer and removed afterwards. With reduced
 * motion the page simply goes to the top.
 */

const LINE = 44; // px, thickness of one line
const TILT = -14; // degrees

let running = false;

const jumpTop = () => {
  if (!scrollToTarget(0, { immediate: true, force: true })) window.scrollTo({ top: 0 });
};

// Keyboard focus follows the page up, to the first control in the header.
const focusTop = () => document.querySelector('header a, header button')?.focus({ preventScroll: true });

const node = (tag, styles = {}) => {
  const el = document.createElement(tag);
  Object.assign(el.style, styles);
  return el;
};

export const backToTop = () => {
  if (running) return;
  if (prefersStill()) {
    jumpTop();
    focusTop();
    return;
  }
  running = true;

  // A square as wide as the screen's diagonal covers the screen at any tilt.
  const side = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight)) + 40;
  const count = Math.ceil(side / LINE);
  const band = side / count;

  // The layer reads the dark surface's tokens but stays see-through.
  const layer = node('div', { position: 'fixed', inset: '0', zIndex: '90', pointerEvents: 'none', overflow: 'hidden' });
  layer.className = 'surface-dark';
  layer.style.background = 'transparent';
  layer.setAttribute('aria-hidden', 'true');

  const field = node('div', {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: `${side}px`,
    height: `${side}px`,
    marginLeft: `${-side / 2}px`,
    marginTop: `${-side / 2}px`,
    transform: `rotate(${TILT}deg)`,
  });

  // Lines overlap their neighbours by a few pixels: tilted edges are
  // anti-aliased, and a bare 1px overlap still left a faint seam.
  const lines = Array.from({ length: count }, (_, i) => {
    const line = node('span', {
      position: 'absolute',
      left: '0',
      top: `${i * band - 2}px`,
      width: '100%',
      height: `${band + 4}px`,
      borderRadius: '9999px',
      background: 'rgb(var(--accent))',
    });
    field.append(line);
    return line;
  });

  // The wordmark sits upright above the lines.
  const lockup = node('div', {
    position: 'absolute',
    inset: '0',
    display: 'grid',
    placeItems: 'center',
  });
  const mark = node('div', {
    display: 'flex',
    alignItems: 'baseline',
    fontFamily: 'var(--font-brand)',
    fontWeight: '800',
    fontSize: 'clamp(3.5rem, 13vw, 9rem)',
    lineHeight: '1',
    letterSpacing: '-0.045em',
    color: 'rgb(var(--on-accent))',
  });
  const word = node('span', { display: 'flex', overflow: 'hidden', paddingBottom: '0.24em' });
  const letters = [...'grovix'].map((ch) => {
    const letter = node('span', { display: 'inline-block' });
    letter.textContent = ch;
    word.append(letter);
    return letter;
  });
  // On cobalt the full stop is white, like the letters.
  const stop = node('span', {
    marginLeft: '0.07em',
    width: '0.2em',
    height: '0.2em',
    borderRadius: '9999px',
    background: 'rgb(var(--on-accent))',
  });
  mark.append(word, stop);
  lockup.append(mark);

  layer.append(field, lockup);
  document.body.append(layer);

  // Lines wait just past the right edge, the link's side. They slide rather
  // than stretch so their rounded heads stay round. Outside the square they
  // are off screen, since the screen sits inside the square's inner circle.
  gsap.set(lines, { xPercent: 100 });
  gsap.set(letters, { yPercent: 115 });
  gsap.set(stop, { scale: 0 });

  const done = () => {
    layer.remove();
    running = false;
  };

  gsap
    .timeline({ onComplete: done })
    // 1. The lines sweep in, bottom first since the link is in the footer.
    .to(lines, { xPercent: 0, duration: 0.7, ease: 'power3.inOut', stagger: { amount: 0.45, from: 'end' } })
    // 2. Covered: go to the top and write the wordmark.
    .call(jumpTop)
    .to(letters, { yPercent: 0, duration: 0.5, ease: 'power4.out', stagger: 0.045 })
    .fromTo(stop, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, '-=0.2')
    // 3. The wordmark lifts out and the lines carry on to the left, top first.
    .to(letters, { yPercent: -115, duration: 0.4, ease: 'power3.in', stagger: 0.025, onStart: focusTop }, '+=0.35')
    .to(stop, { scale: 0, duration: 0.25, ease: 'power2.in' }, '<0.1')
    .to(lines, { xPercent: -100, duration: 0.7, ease: 'power3.inOut', stagger: { amount: 0.45, from: 'start' } }, '-=0.15');
};
