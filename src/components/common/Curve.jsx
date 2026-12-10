import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Outlines in a 100 x 100 box, stretched to the full width of the section.
const shapes = {
  arch: 'M0 100 L0 72 C 28 2 72 2 100 72 L100 100 Z',
  dome: 'M0 100 L0 86 C 22 86 30 4 50 4 C 70 4 78 86 100 86 L100 100 Z',
  left: 'M0 100 L0 60 C 18 6 44 0 62 30 C 76 54 88 62 100 58 L100 100 Z',
  right: 'M0 100 L0 58 C 12 62 24 54 38 30 C 56 0 82 6 100 60 L100 100 Z',
};

/**
 * A hill in the section's own colour that rises over the previous section
 * and flattens as the section scrolls into place. Put it first inside a
 * `relative` section that has a surface class.
 */
const Curve = ({ shape = 'arch' }) => {
  const ref = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        ref.current,
        { scaleY: 1 },
        {
          scaleY: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current.parentElement,
            start: 'top bottom',
            end: 'top 25%',
            scrub: true,
          },
        }
      );
    });
  });

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-[clamp(64px,11vw,170px)] w-full origin-bottom fill-page motion-reduce:hidden"
    >
      <path d={shapes[shape]} />
    </svg>
  );
};

export default Curve;
