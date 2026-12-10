import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

import Header from '../components/sections/Header';
import Hero from '../components/sections/Hero';
import ProblemSection from '../components/sections/ProblemSection';
import ServicesSection from '../components/sections/ServicesSection';
import SelectedWork from '../components/sections/SelectedWork';
import ApproachSection from '../components/sections/ApproachSection';
import TechnologySection from '../components/sections/TechnologySection';
import AboutSection from '../components/sections/AboutSection';
import DifferentiationSection from '../components/sections/DifferentiationSection';
import TestimonialsSection from '../components/sections/TestimonialsSection';
import FaqSection from '../components/sections/FaqSection';
import CTASection from '../components/sections/CTASection';
import Footer from '../components/sections/Footer';
import ContactModal from '../components/sections/ContactModal';
import BrandIntro from '../components/intro/BrandIntro';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

const HEADER_OFFSET = -72;

const LandingPage = () => {
  const mainRef = useRef(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const introDoneRef = useRef(false);

  const openContact = useCallback(() => setIsContactOpen(true), []);
  const closeContact = useCallback(() => setIsContactOpen(false), []);

  // Smooth scrolling and in-page anchor links.
  useEffect(() => {
    window.scrollTo(0, 0);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis = null;
    let onTick = null;

    if (!reduceMotion) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      lenis.on('scroll', ScrollTrigger.update);
      window.__lenis = lenis;
      // No scrolling behind the intro.
      if (!introDoneRef.current) lenis.stop();

      onTick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    }

    const handleAnchorClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href');
      e.preventDefault();

      if (id === '#') {
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo(0, 0);
        return;
      }

      const el = document.querySelector(id);
      if (!el) return;
      if (lenis) lenis.scrollTo(el, { offset: HEADER_OFFSET });
      else el.scrollIntoView();
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      if (onTick) gsap.ticker.remove(onTick);
      if (lenis) lenis.destroy();
      window.__lenis = null;
    };
  }, []);

  // Page-wide scroll animation, driven by three data attributes:
  //   data-split   headline lines rise out of a mask
  //   data-read    words brighten one by one as you scroll past (read-along)
  //   data-reveal  block fades up the first time it enters the viewport
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('[data-split]').forEach((el) => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 0.95,
                ease: 'power4.out',
                stagger: 0.09,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              }),
          });
        });

        gsap.utils.toArray('[data-read]').forEach((el) => {
          SplitText.create(el, {
            type: 'words',
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                self.words,
                { opacity: 0.2 },
                {
                  opacity: 1,
                  ease: 'none',
                  stagger: 0.08,
                  scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 52%', scrub: true },
                }
              ),
          });
        });

        const items = gsap.utils.toArray('[data-reveal]');
        gsap.set(items, { autoAlpha: 0, y: 28 });
        ScrollTrigger.batch(items, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.8,
              ease: 'power3.out',
              stagger: 0.08,
              overwrite: true,
            }),
        });
      });

      // Primary buttons lean towards the pointer.
      mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const cleanups = gsap.utils.toArray('.btn-primary', document).map((button) => {
          const x = gsap.quickTo(button, 'x', { duration: 0.45, ease: 'power3' });
          const y = gsap.quickTo(button, 'y', { duration: 0.45, ease: 'power3' });
          const onMove = (e) => {
            const box = button.getBoundingClientRect();
            x((e.clientX - (box.left + box.width / 2)) * 0.22);
            y((e.clientY - (box.top + box.height / 2)) * 0.3);
          };
          const onLeave = () => {
            x(0);
            y(0);
          };
          button.addEventListener('pointermove', onMove);
          button.addEventListener('pointerleave', onLeave);
          return () => {
            button.removeEventListener('pointermove', onMove);
            button.removeEventListener('pointerleave', onLeave);
          };
        });
        return () => cleanups.forEach((fn) => fn());
      });

      // Web fonts change line lengths, so re-measure once they are in.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: mainRef }
  );

  const handleIntroComplete = useCallback(() => {
    introDoneRef.current = true;
    setIntroDone(true);
    window.__lenis?.start();
    ScrollTrigger.refresh();
  }, []);

  return (
    <div className="surface-light relative min-h-[100dvh] overflow-x-clip">
      {/* Opening brand sequence, on every load. Left out of the static copy
          the build prerenders, where it would only cover the content. */}
      {typeof window !== 'undefined' && <BrandIntro onComplete={handleIntroComplete} />}

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header onOpenContact={openContact} />

      {/* Two hairlines mark the page margins on wide screens, over every block. */}
      <div aria-hidden="true" className="guide-line left-[calc((100vw-1240px)/2)]" />
      <div aria-hidden="true" className="guide-line right-[calc((100vw-1240px)/2)]" />

      <main id="main-content" ref={mainRef}>
        <Hero onOpenContact={openContact} ready={introDone} />
        <ProblemSection />
        <SelectedWork />
        <TestimonialsSection />
        <ServicesSection />
        <ApproachSection />
        <TechnologySection />
        <AboutSection />
        <DifferentiationSection />
        <FaqSection onOpenContact={openContact} />
        <CTASection onOpenContact={openContact} />
      </main>

      <Footer onOpenContact={openContact} />

      <ContactModal isOpen={isContactOpen} onClose={closeContact} />
    </div>
  );
};

export default LandingPage;
