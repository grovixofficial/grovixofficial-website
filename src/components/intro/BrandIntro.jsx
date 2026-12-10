import React, { useRef, useState } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { FINE, prefersStill } from '../../lib/media';

/**
 * Opening sequence, played on every load (under four seconds):
 *   1. the cobalt brand dot pops in at the centre of a dark screen
 *   2. it runs along the baseline and the letters of "grovix" rise behind it
 *   3. it lands as the full stop of the wordmark
 *   4. one thick cobalt brush line paints the screen in three sweeps
 *   5. the page starts underneath and the line is wiped away from where it
 *      began, so the hero shows through from the top down
 *
 * The lockup leans towards the pointer while it is on screen. A click, a key
 * press or the Skip button fast-forwards. With reduced motion it is skipped.
 */

// The brush line, in a 1000 x 1000 box stretched to the screen. Three sweeps
// (right, back left, right again) joined by U-turns. With BRUSH_WIDTH each
// sweep overlaps the next and the outer ones pass the top and bottom edges,
// so together they cover the whole screen. Both ends sit far enough off
// screen that the round cap of an empty line never shows.
const BRUSH_PATH =
  'M -260 150 C 200 90, 700 210, 1000 150 C 1230 150, 1230 500, 1000 500 ' +
  'C 700 560, 300 440, 0 500 C -230 500, -230 850, 0 850 C 300 790, 700 910, 1260 850';
const BRUSH_WIDTH = 420;
const BrandIntro = ({ onComplete }) => {
  const [done, setDone] = useState(false);
  const rootRef = useRef(null);
  const timelineRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return undefined;

      if (prefersStill()) {
        onCompleteRef.current?.();
        setDone(true);
        return undefined;
      }

      const html = document.documentElement;
      const previousOverflow = html.style.overflow;
      html.style.overflow = 'hidden';

      const lockup = root.querySelector('.intro-lockup');
      const dot = root.querySelector('.intro-dot');
      const brush = root.querySelector('.intro-brush path');
      const letters = root.querySelectorAll('.intro-letter');
      let cancelled = false;

      gsap.set(letters, { yPercent: 115 });
      gsap.set(dot, { scale: 0 });
      gsap.set(brush, { drawSVG: '0% 0%' });

      // The lockup leans a little towards the pointer.
      const leanX = gsap.quickTo(lockup, 'x', { duration: 0.6, ease: 'power3' });
      const leanY = gsap.quickTo(lockup, 'y', { duration: 0.6, ease: 'power3' });
      const onMove = (e) => {
        leanX((e.clientX / window.innerWidth - 0.5) * 26);
        leanY((e.clientY / window.innerHeight - 0.5) * 18);
      };
      const fine = window.matchMedia(FINE).matches;
      if (fine) window.addEventListener('pointermove', onMove);

      const hurry = () => timelineRef.current?.timeScale(3.5);
      window.addEventListener('keydown', hurry);

      const build = () => {
        if (cancelled) return;
        const dotSize = dot.offsetWidth;
        const centre = -(lockup.offsetWidth / 2 - dotSize / 2);
        const start = -(lockup.offsetWidth - dotSize * 0.4);

        const tl = gsap.timeline({
          onComplete: () => {
            html.style.overflow = previousOverflow;
            setDone(true);
          },
        });
        timelineRef.current = tl;

        tl.fromTo(dot, { x: centre, scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2.6)' })
          .to(dot, { x: start, duration: 0.3, ease: 'power3.inOut' })
          .addLabel('write')
          .to(dot, { x: 0, duration: 0.7, ease: 'power3.inOut' }, 'write')
          .to(letters, { yPercent: 0, duration: 0.5, ease: 'power4.out', stagger: 0.06 }, 'write+=0.08')
          // The dot lands with a small squash.
          .to(dot, { scaleX: 1.3, scaleY: 0.78, duration: 0.09, ease: 'power1.out' }, 'write+=0.68')
          .to(dot, { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'back.out(3)' })
          // The brush line paints the screen cobalt.
          .addLabel('paint', 'write+=1.12')
          .to(brush, { drawSVG: '0% 100%', duration: 0.85, ease: 'power2.inOut' }, 'paint')
          .to(root.querySelector('.intro-skip'), { autoAlpha: 0, duration: 0.2 }, 'paint')
          .addLabel('wipe', 'paint+=0.87')
          .call(
            () => {
              // The screen is cobalt now: drop the pieces and start the page.
              root.classList.add('is-flooded');
              onCompleteRef.current?.();
            },
            null,
            'wipe'
          )
          // The line is wiped away from where it began.
          .to(brush, { drawSVG: '100% 100%', duration: 1, ease: 'power2.inOut' }, 'wipe+=0.05');
      };

      const fontReady = document.fonts?.load("800 64px 'Outfit Variable'") ?? Promise.resolve();
      Promise.race([fontReady, new Promise((resolve) => setTimeout(resolve, 900))]).then(build, build);

      return () => {
        cancelled = true;
        timelineRef.current?.kill();
        timelineRef.current = null;
        html.style.overflow = previousOverflow;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('keydown', hurry);
      };
    },
    { scope: rootRef }
  );

  if (done) return null;

  return (
    <div
      ref={rootRef}
      role="presentation"
      onClick={() => timelineRef.current?.timeScale(3.5)}
      className="intro-root surface-dark fixed inset-0 z-[100] grid place-items-center bg-page"
    >
      <div
        aria-hidden="true"
        className="intro-lockup flex items-baseline font-brand text-[clamp(4rem,15vw,11rem)] font-extrabold leading-none tracking-[-0.045em] text-ink"
      >
        <span className="flex overflow-hidden pb-[0.24em]">
          {'grovix'.split('').map((letter, i) => (
            <span key={i} className="intro-letter inline-block">
              {letter}
            </span>
          ))}
        </span>
        <span className="intro-dot ml-[0.07em] h-[0.2em] w-[0.2em] shrink-0 rounded-full bg-accent" />
      </div>

      {/* The brush line that paints the screen and is then wiped away. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="intro-brush pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d={BRUSH_PATH}
          fill="none"
          strokeWidth={BRUSH_WIDTH}
          strokeLinecap="round"
          style={{ stroke: 'rgb(var(--accent))' }}
        />
      </svg>

      <button
        type="button"
        className="intro-skip link-line absolute bottom-6 right-6 text-sm font-medium text-muted hover:text-ink sm:bottom-8 sm:right-8"
      >
        Skip
      </button>
      <span className="sr-only" role="status">
        Grovix is loading
      </span>
    </div>
  );
};

export default BrandIntro;
