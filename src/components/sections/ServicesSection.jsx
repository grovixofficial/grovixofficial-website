import React, { useRef, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { gsap, useGSAP } from '../../lib/gsap';
import { MOTION } from '../../lib/media';
import Section from '../common/Section';
import { servicePath } from '../../config/services';

// `page` is the slug of the service page the title links to (config/services.js).
const groups = [
  {
    id: 'ai',
    title: 'AI and automation',
    services: [
      {
        title: 'AI Automation',
        desc: 'Document OCR, invoice extraction and email parsing.',
        page: 'invoice-ocr-automation',
      },
      {
        title: 'Business Automation',
        desc: 'Trigger-based workflows across spreadsheets, databases and accounts.',
      },
      {
        title: 'WhatsApp Automation',
        desc: 'Order confirmations, dispatch tracking and payment reminders.',
        page: 'whatsapp-automation',
      },
      {
        title: 'AI Voice Agents',
        desc: 'Answer and make customer calls in English, Hindi and Gujarati.',
        page: 'ai-voice-agent',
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
        page: 'sap-business-one-add-ons',
      },
      {
        title: 'API & System Integration',
        desc: 'Tally, payment gateways and SAP B1 kept in sync.',
        page: 'tally-integration',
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
        page: 'custom-erp-software',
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
 * list on the right ticks itself off each time you switch. Every group's list
 * is in the page (the closed ones hidden), so search engines read every
 * service, not only the open group.
 */
const ServicesSection = () => {
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const open = `#services-panel-${groups[active].id}`;
        gsap.from(`${open} .service-row`, { autoAlpha: 0, y: 18, duration: 0.5, ease: 'power3.out', stagger: 0.08 });
        gsap.from(`${open} .service-check`, { scale: 0, duration: 0.45, ease: 'back.out(2.2)', stagger: 0.08, delay: 0.15 });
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
    <Section id="services" surface="accent" curve="dome" className="pb-36 pt-20 lg:pb-56 lg:pt-28">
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
                aria-controls={`services-panel-${item.id}`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={`group/tab flex items-center gap-4 py-1.5 text-left font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.03em] transition-[color,transform] duration-300 sm:text-4xl lg:text-5xl ${
                  i === active ? 'text-ink' : 'text-ink/55 hover:translate-x-1.5 hover:text-ink/80'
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

          <div ref={listRef} className="min-h-[20rem] lg:col-span-6 lg:col-start-7 lg:min-h-[21rem]">
            {groups.map((item, i) => (
              <div
                key={item.id}
                role="tabpanel"
                id={`services-panel-${item.id}`}
                aria-labelledby={`services-tab-${item.id}`}
                hidden={i !== active}
              >
                <ul>
                  {item.services.map((service) => (
                    <li key={service.title} className="service-row group/row flex gap-4 border-t border-line py-5 first:border-t-0 first:pt-0">
                      <span className="service-check mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-[rotate,scale] duration-300 ease-out group-hover/row:[rotate:-12deg] group-hover/row:[scale:1.12]">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <div className="transition-transform duration-300 ease-out group-hover/row:translate-x-1.5">
                        <h3 className="font-display text-xl font-semibold tracking-[-0.015em] text-ink">
                          {service.page ? (
                            <a href={servicePath(service.page)} className="group/link inline-flex items-center gap-1.5">
                              <span className="link-line">{service.title}</span>
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            </a>
                          ) : (
                            service.title
                          )}
                        </h3>
                        <p className="mt-1.5 max-w-[52ch] text-[15px] leading-relaxed text-muted">{service.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};

export default ServicesSection;
