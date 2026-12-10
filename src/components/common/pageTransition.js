import { gsap } from '../../lib/gsap';
import { prefersStill } from '../../lib/media';
import { scrollToTarget } from '../../lib/scroll';
import { el } from '../../lib/dom';

/**
 * Moving to a section from the navigation plays as a page change:
 *   1. the current view dims
 *   2. a panel in the target section's own background rises from the bottom,
 *      a little narrower than the screen, with rounded top corners
 *   3. it grows to fill the screen
 *   4. underneath, the page jumps to the section, and the panel clears so the
 *      section is simply there
 *
 * Drawn in a fixed layer that is removed afterwards. With reduced motion the
 * page goes straight to the section.
 */

let running = false;

const jumpTo = (target) => {
  if (!scrollToTarget(target, { immediate: true, force: true })) target.scrollIntoView();
};

// The first solid background at or above the target, so the panel lands on
// exactly the colour the section shows.
const backgroundOf = (target) => {
  for (let node = target; node && node !== document.documentElement; node = node.parentElement) {
    const colour = getComputedStyle(node).backgroundColor;
    if (colour && colour !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(colour)) return colour;
  }
  return getComputedStyle(document.body).backgroundColor;
};

const clip = (top, side, radius) => `inset(${top}% ${side}% 0% ${side}% round ${radius}px ${radius}px 0px 0px)`;

export const pageTransition = (target) => {
  if (!target) return;
  if (prefersStill()) {
    jumpTo(target);
    return;
  }
  if (running) return;
  running = true;

  const side = window.innerWidth < 640 ? 4 : 9; // % gap either side while it rises

  const layer = el('div', { position: 'fixed', inset: '0', zIndex: '90', pointerEvents: 'none' });
  layer.setAttribute('aria-hidden', 'true');
  const dim = el('div', { position: 'absolute', inset: '0', background: 'rgb(0 0 0 / 0.5)', opacity: '0' });
  const panel = el('div', {
    position: 'absolute',
    inset: '0',
    background: backgroundOf(target),
    clipPath: clip(100, side, 16),
  });
  layer.append(dim, panel);
  document.body.append(layer);

  gsap
    .timeline({
      onComplete: () => {
        layer.remove();
        running = false;
      },
    })
    .to(dim, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0)
    // The next "page" rises as a card, then opens out to the full screen.
    .to(panel, { clipPath: clip(16, side, 16), duration: 0.55, ease: 'power3.out' }, 0.05)
    .to(panel, { clipPath: clip(0, 0, 0), duration: 0.45, ease: 'power3.inOut' })
    .call(() => {
      jumpTo(target);
      dim.remove();
    })
    .to(panel, { opacity: 0, duration: 0.4, ease: 'power2.out' }, '+=0.05');
};
