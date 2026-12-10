import React, { useRef } from 'react';
import { Mail, Phone } from 'lucide-react';
import { gsap, useGSAP } from '../../lib/gsap';
import { FINE_MOTION } from '../../lib/media';
import { on } from '../../lib/dom';
import { CONTACT } from '../../config/site';
import Section from '../common/Section';
import TalkButton from '../common/TalkButton';

const CTASection = ({ onOpenContact }) => {
  const sectionRef = useRef(null);
  const lightRef = useRef(null);

  // A soft cobalt light follows the pointer across the block.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FINE_MOTION, () => {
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
        return on(section, { pointermove: onMove, pointerenter: onEnter, pointerleave: onLeave });
      });
    },
    { scope: sectionRef }
  );

  return (
    <Section ref={sectionRef} id="contact" surface="dark" curve="dome" className="pb-20 pt-24 lg:pb-28 lg:pt-36">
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
            <TalkButton onClick={onOpenContact} arrow="h-5 w-5" className="btn btn-primary h-14 px-8 text-base" />

            <ul className="space-y-2.5 text-[15px] text-ink">
              <li>
                <a href={CONTACT.emailHref} className="inline-flex items-center gap-2.5 hover:underline">
                  <Mail className="h-4 w-4 shrink-0 text-accent-ink" strokeWidth={2} aria-hidden="true" />
                  {CONTACT.email}
                </a>
              </li>
              <li>
                <a href={CONTACT.phoneHref} className="inline-flex items-center gap-2.5 hover:underline">
                  <Phone className="h-4 w-4 shrink-0 text-accent-ink" strokeWidth={2} aria-hidden="true" />
                  {CONTACT.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
};

export default CTASection;
