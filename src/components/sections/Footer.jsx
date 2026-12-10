import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { drawLandscape, drawPixelWordmark } from '../hero/pixelLandscape';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const navigation = [
  { label: 'Services', href: '#services' },
  { label: 'Solutions', href: '#problem' },
  { label: 'Work', href: '#work' },
  { label: 'Approach', href: '#approach' },
  { label: 'About', href: '#about' },
];

const columnTitle = 'text-sm font-semibold text-ink';
const columnLink = 'link-line text-[15px] text-muted transition-colors duration-200 hover:text-ink';

const Footer = ({ onOpenContact }) => {
  const footerRef = useRef(null);
  const skyRef = useRef(null);
  const markRef = useRef(null);
  const hillsRef = useRef(null);

  // The page closes on a strip of generated pixel hills at night. The wordmark
  // stands behind them and rises like the moon as the footer arrives; its dot
  // is the moon. Three stacked canvases: sky, wordmark, hills.
  useGSAP(
    () => {
      const horizon = 0.7;
      const draw = () => {
        const box = skyRef.current.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const width = box.width < 700 ? 360 : 720;
        const height = Math.round((width * box.height) / box.width);
        const shared = { width, height, horizon, theme: 'night', seed: 9 };
        drawLandscape(skyRef.current, { ...shared, layer: 'sky' });
        drawLandscape(hillsRef.current, { ...shared, layer: 'hills' });
        drawPixelWordmark(markRef.current, { width, height, baseline: horizon - 0.15 });
      };
      draw();
      // The letters need the display font; redraw once it is in.
      document.fonts?.load("800 64px 'Outfit Variable'").then(draw);
      const media = window.matchMedia('(min-width: 700px)');
      media.addEventListener('change', draw);

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          markRef.current,
          { yPercent: 46 },
          {
            yPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: skyRef.current.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
          }
        );
      });

      // The scene has depth: sky, wordmark and hills shift by different
      // amounts as the pointer crosses it.
      const strip = skyRef.current.parentElement;
      mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const markX = gsap.quickTo(markRef.current, 'x', { duration: 0.9, ease: 'power3' });
        const hillsX = gsap.quickTo(hillsRef.current, 'x', { duration: 0.9, ease: 'power3' });
        gsap.set(hillsRef.current, { scale: 1.04 });
        const onMove = (e) => {
          const shift = e.clientX / window.innerWidth - 0.5;
          markX(shift * -28);
          hillsX(shift * 22);
        };
        const onLeave = () => {
          markX(0);
          hillsX(0);
        };
        strip.addEventListener('pointermove', onMove);
        strip.addEventListener('pointerleave', onLeave);
        return () => {
          strip.removeEventListener('pointermove', onMove);
          strip.removeEventListener('pointerleave', onLeave);
        };
      });

      return () => media.removeEventListener('change', draw);
    },
    { scope: footerRef }
  );

  return (
    <footer ref={footerRef} data-surface="dark" className="surface-dark relative z-10 overflow-hidden">
      <div className="container-page grid grid-cols-1 gap-12 border-t border-line py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <p className="max-w-[24ch] font-display text-2xl font-medium leading-snug tracking-[-0.015em] text-ink sm:col-span-2 lg:col-span-6">
          AI systems, automation and custom software for growing businesses.
        </p>

        <div className="lg:col-span-3">
          <h2 className={columnTitle}>Company</h2>
          <ul className="mt-4 space-y-2.5">
            {navigation.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={columnLink}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className={columnTitle}>Contact</h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <a href="mailto:grovixoffical@gmail.com" className={columnLink}>
                grovixoffical@gmail.com
              </a>
            </li>
            <li>
              <a href="tel:+919875003040" className={columnLink}>
                +91 98750 03040
              </a>
            </li>
            <li>
              <button type="button" onClick={onOpenContact} className={`${columnLink} text-left`}>
                Let's talk
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-page flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 text-sm text-muted">
        <span>&copy; {new Date().getFullYear()} Grovix. All rights reserved.</span>
        <a href="#" className="link-line text-ink">
          Back to top
        </a>
      </div>

      {/* Sky, wordmark and hills, back to front. The strip is interactive, so it takes pointer events. */}
      <div aria-hidden="true" className="relative h-[clamp(230px,37vw,540px)] overflow-hidden">
        {[skyRef, markRef, hillsRef].map((ref, i) => (
          <canvas key={i} ref={ref} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} />
        ))}
      </div>
    </footer>
  );
};

export default Footer;
