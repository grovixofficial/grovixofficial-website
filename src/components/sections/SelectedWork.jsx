import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const caseStudies = [
  {
    category: 'Manufacturing ERP',
    title: 'Neeta Engineering',
    cover: 'surface-dark',
    place: 'lg:col-span-6 lg:col-start-1',
    speed: 0.2,
    desc: 'Live inventory, delivery challans and GST invoicing in one manufacturing ERP.',
    pipeline: ['Material inward (CR)', 'Stock allocation', 'Delivery challan', 'GST and bonds'],
    tech: ['React', 'Node.js', 'MongoDB', 'Gemini AI'],
  },
  {
    category: 'Cloud ERP for MSMEs',
    title: 'BillGenie',
    cover: 'surface-accent',
    place: 'lg:col-span-5 lg:col-start-8 lg:mt-48',
    speed: 1,
    desc: 'GST invoices, BOM manufacturing and double-entry ledgers in one suite.',
    pipeline: ['Order and quotation', 'BOM production', 'GST and SAP B1', 'Ledger sync'],
    tech: ['React', 'Node.js', 'MongoDB', 'REST APIs'],
  },
  {
    category: 'Operations',
    title: 'Logistics and Tally Prime bridge',
    cover: 'surface-light !bg-sunken',
    place: 'lg:col-span-5 lg:col-start-2 lg:mt-4',
    speed: 0.55,
    desc: 'Dispatch, GST billing and accounts with a two-way sync to Tally Prime.',
    pipeline: ['Dispatch manifest', 'Stock reservation', 'SAP B1 sync', 'Tally XML write'],
    tech: ['TypeScript', 'FastAPI', 'PostgreSQL', 'Tally XML'],
  },
  {
    category: 'AI and document OCR',
    title: 'Invoice extraction and PO intake',
    cover: 'surface-dark',
    place: 'lg:col-span-6 lg:col-start-7 lg:mt-40',
    speed: 1.3,
    desc: 'AI reads vendor invoices and checks every line against its purchase order.',
    pipeline: ['Invoice intake', 'OCR extraction', 'PO reconciliation', 'ERP posting'],
    tech: ['Python', 'FastAPI', 'Document OCR', 'SAP B1 API'],
  },
];

// The four stages of each system. A light runs down the rail from the first
// stage to the last: on hover, or on arrival where there is no hover.
const Pipeline = ({ steps }) => (
  <ol className="relative">
    <span aria-hidden="true" className="absolute bottom-6 left-[5px] top-6 w-px bg-line" />
    <span
      aria-hidden="true"
      className="work-rail absolute bottom-6 left-[5px] top-6 w-px origin-top scale-y-0 bg-accent-ink transition-transform duration-[900ms] ease-out group-hover:scale-y-100 group-[.is-live]:scale-y-100"
    />
    {steps.map((step, i) => (
      <li key={step} className="relative flex items-center gap-4 py-3.5">
        <span
          aria-hidden="true"
          style={{ transitionDelay: `${i * 220}ms` }}
          className="work-dot relative h-[11px] w-[11px] shrink-0 rounded-full border-2 border-accent-ink bg-page transition-colors duration-300 group-hover:bg-accent-ink group-[.is-live]:bg-accent-ink"
        />
        <span className="font-display text-xl font-medium tracking-[-0.015em] text-ink sm:text-2xl">{step}</span>
      </li>
    ))}
  </ol>
);

const SelectedWork = () => {
  const sectionRef = useRef(null);

  // Wide screens: the cards sit at different heights and drift at different
  // speeds, so the grid loosens as you scroll through it.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.work-card').forEach((card) => {
          const speed = Number(card.dataset.speed);
          gsap.fromTo(
            card,
            { y: speed * 70 },
            {
              y: speed * -110,
              ease: 'none',
              scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
            }
          );
        });
      });

      mm.add('(hover: none)', () => {
        gsap.utils.toArray('.work-card').forEach((card) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 60%',
            once: true,
            onEnter: () => card.classList.add('is-live'),
          });
        });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.work-cover').forEach((cover) => {
          gsap.from(cover, {
            clipPath: 'inset(100% 0% 0% 0% round 16px)',
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: cover, start: 'top 88%', once: true },
          });
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id="work" data-surface="light" className="surface-light relative z-10 py-20 lg:py-28">
      <div className="container-page">
        <h2 data-split className="h-section max-w-[16ch]">
          Systems that solve real business problems.
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-16 lg:mt-20 lg:grid-cols-12 lg:items-start lg:gap-y-0">
          {caseStudies.map((project) => (
            <article key={project.title} data-speed={project.speed} className={`work-card group ${project.place}`}>
              <div
                className={`work-cover ${project.cover} rounded-2xl p-7 transition-transform duration-500 ease-out group-hover:-translate-y-1.5 sm:p-10`}
                style={{ clipPath: 'inset(0% 0% 0% 0% round 16px)' }}
              >
                <Pipeline steps={project.pipeline} />
              </div>

              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[1.7rem]">
                  {project.title}
                </h3>
                <p className="text-sm text-muted">{project.category}</p>
              </div>
              <p className="mt-2 max-w-[46ch] text-base leading-relaxed text-muted">{project.desc}</p>
              <p className="mt-3 font-mono text-[13px] leading-relaxed text-muted">
                <span className="sr-only">Built with </span>
                {project.tech.join(', ')}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SelectedWork;
