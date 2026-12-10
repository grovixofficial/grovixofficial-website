import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Check } from 'lucide-react';
import Curve from '../common/Curve';

gsap.registerPlugin(useGSAP);

const groups = [
  {
    id: 'ai',
    title: 'AI and automation',
    services: [
      {
        title: 'AI Automation',
        desc: 'Document OCR, invoice extraction and email parsing.',
      },
      {
        title: 'Business Automation',
        desc: 'Trigger-based workflows across spreadsheets, databases and accounts.',
      },
      {
        title: 'WhatsApp Automation',
        desc: 'Order confirmations, dispatch tracking and payment reminders.',
      },
    ],
  },
  {
    id: 'integration',
    title: 'Integration and data',
    services: [
      {
        title: 'SAP Business One (SAP B1) Add-ons',
        desc: 'Add-on modules, custom reports and integrations for SAP B1.',
      },
      {
        title: 'API & System Integration',
        desc: 'Tally, payment gateways and SAP B1 kept in sync.',
      },
      {
        title: 'Business Dashboards',
        desc: 'Sales, dispatches and stock in one live view.',
      },
    ],
  },
  {
    id: 'software',
    title: 'Custom software',
    services: [
      {
        title: 'ERP & CRM Software',
        desc: 'Built around your pipeline, stock rules and ledgers.',
      },
      {
        title: 'Custom Software',
        desc: 'For the problems off-the-shelf software does not cover.',
      },
      {
        title: 'Web Applications',
        desc: 'Secure portals for office staff and management.',
      },
      {
        title: 'Mobile Applications',
        desc: 'Apps for field sales, drivers and warehouse scanning.',
      },
    ],
  },
];

/**
 * Three groups of services. The group names are large tabs on the left; the
 * list on the right ticks itself off each time you switch.
 */
const ServicesSection = () => {
  const [active, setActive] = useState(0);
  const listRef = useRef(null);
  const group = groups[active];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.service-row', { autoAlpha: 0, y: 18, duration: 0.5, ease: 'power3.out', stagger: 0.08 });
        gsap.from('.service-check', { scale: 0, duration: 0.45, ease: 'back.out(2.2)', stagger: 0.08, delay: 0.15 });
      });
    },
    { scope: listRef, dependencies: [active], revertOnUpdate: true }
  );

  const onKeyDown = (e) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (active + move + groups.length) % groups.length;
    setActive(next);
    document.getElementById(`services-tab-${groups[next].id}`)?.focus();
  };

  return (
    <section id="services" data-surface="accent" className="surface-accent relative z-10 pb-36 pt-20 lg:pb-56 lg:pt-28">
      <Curve shape="dome" />
      <div className="container-page">
        <h2 data-split className="h-section max-w-[16ch]">
          Digital systems built around your business.
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div
            role="tablist"
            aria-label="Service groups"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="flex flex-col items-start gap-1 lg:col-span-5 lg:gap-2"
          >
            {groups.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`services-tab-${item.id}`}
                aria-selected={i === active}
                aria-controls="services-panel"
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={`group/tab flex items-center gap-4 py-1.5 text-left font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.03em] transition-[color,transform] duration-300 sm:text-4xl lg:text-5xl ${
                  i === active ? 'text-ink' : 'text-ink/45 hover:translate-x-1.5 hover:text-ink/80'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-px bg-ink transition-[width] duration-300 ${i === active ? 'w-8 lg:w-12' : 'w-0'}`}
                />
                {item.title}
              </button>
            ))}
          </div>

          <div
            ref={listRef}
            role="tabpanel"
            id="services-panel"
            aria-labelledby={`services-tab-${group.id}`}
            className="min-h-[20rem] lg:col-span-6 lg:col-start-7 lg:min-h-[21rem]"
          >
            <ul>
              {group.services.map((service) => (
                <li key={service.title} className="service-row group/row flex gap-4 border-t border-line py-5 first:border-t-0 first:pt-0">
                  <span className="service-check mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-[rotate,scale] duration-300 ease-out group-hover/row:[rotate:-12deg] group-hover/row:[scale:1.12]">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  <div className="transition-transform duration-300 ease-out group-hover/row:translate-x-1.5">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.015em] text-ink">{service.title}</h3>
                    <p className="mt-1.5 max-w-[52ch] text-[15px] leading-relaxed text-muted">{service.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
