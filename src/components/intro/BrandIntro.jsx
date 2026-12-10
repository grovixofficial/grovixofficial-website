import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/**
 * Opening sequence, played on every load (about three seconds):
 *   1. the cobalt brand dot pops in at the centre of a dark screen
 *   2. it runs along the baseline and the letters of "grovix" rise behind it
 *   3. it lands as the full stop of the wordmark, then grows until it floods
 *      the screen
 *   4. the cobalt sheet lifts away with a curved edge and the hero starts
 *
 * The lockup leans towards the pointer while it is on screen. A click, a key
 * press or the Skip button fast-forwards. With reduced motion it is skipped.
 */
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

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        onCompleteRef.current?.();
        setDone(true);
        return undefined;
      }

      const html = document.documentElement;
      const previousOverflow = html.style.overflow;
      html.style.overflow = 'hidden';

      const lockup = root.querySelector('.intro-lockup');
      const dot = root.querySelector('.intro-dot');
      const flood = root.querySelector('.intro-flood');
      const letters = root.querySelectorAll('.intro-letter');
      let cancelled = false;

      gsap.set(letters, { yPercent: 115 });
      gsap.set(dot, { scale: 0 });

      // The lockup leans a little towards the pointer.
      const leanX = gsap.quickTo(lockup, 'x', { duration: 0.6, ease: 'power3' });
      const leanY = gsap.quickTo(lockup, 'y', { duration: 0.6, ease: 'power3' });
      const onMove = (e) => {
        leanX((e.clientX / window.innerWidth - 0.5) * 26);
        leanY((e.clientY / window.innerHeight - 0.5) * 18);
      };
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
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
          .addLabel('flood', 'write+=1.12')
          .call(
            () => {
              const box = dot.getBoundingClientRect();
              const cx = box.left + box.width / 2;
              const cy = box.top + box.height / 2;
              const reach = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
              gsap.set(flood, { width: box.width, height: box.height, x: box.left, y: box.top, autoAlpha: 1 });
              gsap.to(flood, { scale: (reach * 2) / box.width + 0.5, duration: 0.55, ease: 'power3.in' });
            },
            null,
            'flood'
          )
          .to(root.querySelector('.intro-skip'), { autoAlpha: 0, duration: 0.2 }, 'flood')
          .addLabel('lift', 'flood+=0.58')
          .call(
            () => {
              // The screen is cobalt now: drop the pieces and start the page.
              root.classList.add('is-flooded');
              onCompleteRef.current?.();
            },
            null,
            'lift'
          )
          .to(root, { yPercent: -125, duration: 0.8, ease: 'power4.inOut' }, 'lift');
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
        className="intro-lockup flex items-baseline font-display text-[clamp(4rem,15vw,11rem)] font-extrabold leading-none tracking-[-0.045em] text-ink"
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

      {/* Grows out of the dot until the whole screen is cobalt. */}
      <span aria-hidden="true" className="intro-flood invisible fixed left-0 top-0 rounded-full bg-accent" />

      {/* Curved trailing edge of the sheet as it lifts. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="intro-edge pointer-events-none absolute inset-x-0 top-[calc(100%-1px)] hidden h-[25%] w-full"
      >
        <path d="M0 0 L100 0 L100 22 C 72 100 28 100 0 22 Z" />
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
