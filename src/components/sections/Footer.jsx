import React, { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { FINE_MOTION, MOTION } from '../../lib/media';
import { on } from '../../lib/dom';
import { CONTACT, NAV_LINKS, TALK_LABEL } from '../../config/site';
import { GUIDES_INDEX, GUIDES_PATH } from '../../config/guides';
import { SERVICES, servicePath } from '../../config/services';
import { drawLandscape, drawPixelWordmark, runNightSky } from '../hero/pixelLandscape';
import { backToTop } from '../common/backToTop';

const columnTitle = 'text-sm font-semibold text-ink';
const columnLink = 'link-line text-[15px] text-muted transition-colors duration-200 hover:text-ink';

const Footer = ({ onOpenContact, home = '' }) => {
  const footerRef = useRef(null);
  const skyRef = useRef(null);
  const duskRef = useRef(null);
  const starsRef = useRef(null);
  const markRef = useRef(null);
  const hillsRef = useRef(null);
  const stripRef = useRef(null);

  // The page closes on a strip of generated pixel hills at night. The wordmark
  // stands behind them and rises like the moon as the footer arrives; its dot
  // is the moon. As it rises, the sky goes from dusk to night, the stars come
  // out and twinkle, and now and then one falls. Stacked canvases, back to
  // front: night sky, dusk sky, live stars, wordmark, hills.
  useGSAP(
    () => {
      const horizon = 0.7;
      const seed = 9;
      let size = null;
      let stars = null;
      let starsOn = false;
      let motion = false;
      let near = false;

      const startStars = () => {
        stars?.stop();
        stars = runNightSky(starsRef.current, { ...size, horizon, seed });
        if (starsOn) stars.start();
      };

      const draw = () => {
        if (!near) return;
        const box = skyRef.current.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const width = box.width < 700 ? 360 : 720;
        const height = Math.round((width * box.height) / box.width);
        size = { width, height };
        const shared = { width, height, horizon, seed, layer: 'sky' };
        drawLandscape(skyRef.current, { ...shared, theme: 'night' });
        drawLandscape(duskRef.current, { ...shared, theme: 'dusk' });
        drawLandscape(hillsRef.current, { ...shared, theme: 'night', layer: 'hills' });
        drawPixelWordmark(markRef.current, { width, height, baseline: horizon - 0.15 });
        if (motion) startStars();
      };
      // The canvases take a while to draw, so wait until the strip is about a
      // screen away.
      const approach = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          approach.disconnect();
          near = true;
          draw();
        },
        { rootMargin: '120% 0px' }
      );
      approach.observe(stripRef.current);
      // The letters need the display font; redraw once it is in.
      document.fonts?.load("800 64px 'Outfit Variable'").then(draw);
      const media = window.matchMedia('(min-width: 700px)');
      media.addEventListener('change', draw);

      // With reduced motion the dusk layer stays hidden (see its class): a
      // still night sky, no twinkle, no falling stars.
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const scrub = { trigger: stripRef.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 };
        gsap.fromTo(markRef.current, { yPercent: 46 }, { yPercent: 0, ease: 'none', scrollTrigger: scrub });
        gsap.fromTo(duskRef.current, { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { ...scrub } });
        gsap.fromTo(starsRef.current, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { ...scrub } });

        motion = true;
        if (size) startStars();
        // Only animate while the strip is on screen.
        ScrollTrigger.create({
          trigger: stripRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: ({ isActive }) => {
            starsOn = isActive;
            if (isActive) stars?.start();
            else stars?.stop();
          },
        });
        return () => {
          stars?.stop();
          stars = null;
          motion = false;
          starsOn = false;
        };
      });

      // The scene has depth: sky, wordmark and hills shift by different
      // amounts as the pointer crosses it.
      const strip = stripRef.current;
      mm.add(FINE_MOTION, () => {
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
        return on(strip, { pointermove: onMove, pointerleave: onLeave });
      });

      return () => {
        approach.disconnect();
        media.removeEventListener('change', draw);
      };
    },
    { scope: footerRef }
  );

  return (
    <footer ref={footerRef} data-surface="dark" className="surface-dark relative z-10 overflow-hidden">
      <div className="container-page grid grid-cols-1 gap-12 border-t border-line py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <p className="max-w-[24ch] font-display text-2xl font-medium leading-snug tracking-[-0.015em] text-ink sm:col-span-2 lg:col-span-4">
          AI systems, automation and custom software for growing businesses.
        </p>

        <div className="lg:col-span-3">
          <p className={columnTitle}>Services</p>
          <ul className="mt-4 space-y-2.5">
            {SERVICES.map((service) => (
              <li key={service.slug}>
                <a href={servicePath(service.slug)} className={columnLink}>
                  {service.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className={columnTitle}>Company</p>
          <ul className="mt-4 space-y-2.5">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={`${home}${link.href}`} className={columnLink}>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a href={GUIDES_PATH} className={columnLink}>
                {GUIDES_INDEX.name}
              </a>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <p className={columnTitle}>Contact</p>
          <ul className="mt-4 space-y-2.5">
            <li>
              <a href={CONTACT.emailHref} className={columnLink}>
                {CONTACT.email}
              </a>
            </li>
            <li>
              <a href={CONTACT.phoneHref} className={columnLink}>
                {CONTACT.phone}
              </a>
            </li>
            <li>
              <button type="button" onClick={onOpenContact} className={`${columnLink} text-left`}>
                {TALK_LABEL}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-page flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 text-sm text-muted">
        <span>&copy; {new Date().getFullYear()} Grovix. All rights reserved.</span>
        <a
          href="#"
          onClick={(e) => {
            // Handled here, not by the page-wide anchor handler.
            e.preventDefault();
            e.stopPropagation();
            backToTop();
          }}
          className="link-line text-ink"
        >
          Back to top
        </a>
      </div>

      {/* Night sky, dusk sky, live stars, wordmark and hills, back to front.
          The strip is interactive, so it takes pointer events. */}
      <div ref={stripRef} aria-hidden="true" className="relative h-[clamp(230px,37vw,540px)] overflow-hidden">
        {[skyRef, duskRef, starsRef, markRef, hillsRef].map((ref, i) => (
          <canvas
            key={i}
            ref={ref}
            className={`absolute inset-0 h-full w-full ${ref === duskRef ? 'opacity-0' : ''}`}
            style={{ imageRendering: 'pixelated' }}
          />
        ))}
      </div>
    </footer>
  );
};

export default Footer;
