import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import Curve from '../common/Curve';

gsap.registerPlugin(useGSAP);

const CTASection = ({ onOpenContact }) => {
  const sectionRef = useRef(null);
  const lightRef = useRef(null);

  // A soft cobalt light follows the pointer across the block.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const section = sectionRef.current;
        const light = lightRef.current;
        const x = gsap.quickTo(light, 'x', { duration: 0.7, ease: 'power3' });
        const y = gsap.quickTo(light, 'y', { duration: 0.7, ease: 'power3' });
        const onMove = (e) => {
          const box = section.getBoundingClientRect();
          x(e.clientX - box.left);
          y(e.clientY - box.top);
        };
        const onEnter = () => gsap.to(light, { autoAlpha: 1, duration: 0.5 });
        const onLeave = () => gsap.to(light, { autoAlpha: 0, duration: 0.5 });
        section.addEventListener('pointermove', onMove);
        section.addEventListener('pointerenter', onEnter);
        section.addEventListener('pointerleave', onLeave);
        return () => {
          section.removeEventListener('pointermove', onMove);
          section.removeEventListener('pointerenter', onEnter);
          section.removeEventListener('pointerleave', onLeave);
        };
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-surface="dark"
      className="surface-dark relative z-10 pb-20 pt-24 lg:pb-28 lg:pt-36"
    >
      <Curve shape="dome" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          ref={lightRef}
          className="invisible absolute left-0 top-0 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(closest-side, rgb(var(--accent) / 0.22), rgb(var(--accent) / 0))' }}
        />
      </div>
      <div className="container-page relative">
        <h2
          data-split
          className="max-w-[14ch] font-display text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl lg:text-7xl xl:text-8xl"
        >
          Have a business process worth automating?
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
          <p data-reveal className="lede lg:col-span-6">
            Tell us what is slowing your business down. The first 30-minute workflow review is free.
          </p>

          <div data-reveal className="flex flex-col items-start gap-6 lg:col-span-5 lg:col-start-8">
            <button type="button" onClick={onOpenContact} className="btn btn-primary h-14 px-8 text-base">
              <span className="btn-roll">
                <span>Let's talk</span>
              </span>
              <ArrowUpRight className="btn-arrow h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>

            <ul className="space-y-2.5 text-[15px] text-ink">
              <li>
                <a href="mailto:grovixoffical@gmail.com" className="inline-flex items-center gap-2.5 hover:underline">
                  <Mail className="h-4 w-4 shrink-0 text-accent-ink" strokeWidth={2} aria-hidden="true" />
                  grovixoffical@gmail.com
                </a>
              </li>
              <li>
                <a href="tel:+919875003040" className="inline-flex items-center gap-2.5 hover:underline">
                  <Phone className="h-4 w-4 shrink-0 text-accent-ink" strokeWidth={2} aria-hidden="true" />
                  +91 98750 03040
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
