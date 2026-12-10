import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Curve from '../common/Curve';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const steps = [
  {
    title: 'Discover',
    headline: 'Understand the process, the users, the systems and the bottlenecks.',
    deliverable: 'Process audit and bottleneck map',
  },
  {
    title: 'Design',
    headline: 'Define the workflow, the architecture and the user experience.',
    deliverable: 'Clickable prototype and integration spec',
  },
  {
    title: 'Build',
    headline: 'Develop the automation, software, integrations or AI system.',
    deliverable: 'Production software and automated workflows',
  },
  {
    title: 'Deploy',
    headline: 'Launch, test and integrate into the real business environment.',
    deliverable: 'Live deployment, staff training and handoff',
  },
  {
    title: 'Improve',
    headline: 'Monitor usage, fix issues and keep improving the system.',
    deliverable: 'Ongoing support and new features',
  },
];

const ApproachSection = () => {
  const listRef = useRef(null);

  // A rail beside the steps fills in as you scroll through them.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.approach-step').forEach((step) => {
          ScrollTrigger.create({ trigger: step, start: 'top 62%', end: 'bottom 62%', toggleClass: 'is-active' });
        });

        gsap.fromTo(
          '.approach-fill',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: listRef.current, start: 'top 62%', end: 'bottom 62%', scrub: 0.4 },
          }
        );
      });
    },
    { scope: listRef }
  );

  return (
    <section id="approach" data-surface="light" className="surface-light relative z-10 py-20 lg:py-28">
      <Curve shape="left" />
      <div className="container-page grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 data-split className="h-section max-w-[14ch]">
              From business problem to working system.
            </h2>
          </div>
        </div>

        <div ref={listRef} className="relative pl-7 sm:pl-10 lg:col-span-7">
          <div aria-hidden="true" className="absolute bottom-1 left-0 top-1 w-px bg-line" />
          <div aria-hidden="true" className="approach-fill absolute bottom-1 left-0 top-1 w-px origin-top bg-accent" />

          <ol>
            {steps.map((step, i) => (
              <li key={step.title} data-reveal className={i > 0 ? 'mt-12 lg:mt-16' : ''}>
                <div className="approach-step">
                  <h3 className="font-display text-3xl font-semibold leading-none tracking-[-0.025em] text-accent-ink sm:text-4xl">
                    {step.title}
                  </h3>
                  <p className="mt-4 max-w-[40ch] text-lg font-medium leading-snug text-ink">{step.headline}</p>
                  <p className="mt-3 text-[15px] text-muted">
                    You get: <span className="font-medium text-ink">{step.deliverable}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default ApproachSection;
