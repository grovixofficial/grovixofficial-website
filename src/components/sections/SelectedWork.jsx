import React, { useRef, useState } from 'react';
import { ArrowUpRight, Check, Undo2 } from 'lucide-react';
import { gsap, useGSAP } from '../../lib/gsap';
import { FINE_MOTION, LG_UP, MD_UP, MOTION } from '../../lib/media';
import { scrollToTarget } from '../../lib/scroll';
import { on } from '../../lib/dom';

import neetaCover from '../../assets/work/neeta.jpg';
import billgenieCover from '../../assets/work/billgenie.jpg';
import tallyCover from '../../assets/work/tally.jpg';
import invoiceCover from '../../assets/work/invoice.jpg';

// The covers are illustrations of what each system does, drawn for this page.
const projects = [
  {
    id: 'neeta',
    category: 'Manufacturing ERP',
    title: 'Neeta Engineering',
    tone: 'surface-dark',
    cover: neetaCover,
    alt: 'Illustration of a stock allocation grid with a delivery challan lifted out of it',
    desc: 'Live inventory, delivery challans and GST invoicing in one manufacturing ERP.',
    pipeline: ['Material inward (CR)', 'Stock allocation', 'Delivery challan', 'GST and bonds'],
    tech: ['React', 'Node.js', 'MongoDB', 'Gemini AI'],
  },
  {
    id: 'billgenie',
    category: 'Cloud ERP for MSMEs',
    title: 'BillGenie',
    tone: 'surface-accent',
    cover: billgenieCover,
    alt: 'Illustration of GST invoices fanned over a double-entry ledger',
    desc: 'GST invoices, BOM manufacturing and double-entry ledgers in one suite.',
    pipeline: ['Order and quotation', 'BOM production', 'GST and SAP B1', 'Ledger sync'],
    tech: ['React', 'Node.js', 'MongoDB', 'REST APIs'],
  },
  {
    id: 'tally',
    category: 'Operations',
    title: 'Logistics and Tally Prime bridge',
    tone: 'surface-light work-face-paper',
    cover: tallyCover,
    alt: 'Illustration of a dispatch manifest syncing both ways with Tally Prime',
    desc: 'Dispatch, GST billing and accounts with a two-way sync to Tally Prime.',
    pipeline: ['Dispatch manifest', 'Stock reservation', 'SAP B1 sync', 'Tally XML write'],
    tech: ['TypeScript', 'FastAPI', 'PostgreSQL', 'Tally XML'],
  },
  {
    id: 'invoice',
    category: 'AI and document OCR',
    title: 'Invoice extraction and PO intake',
    tone: 'surface-dark',
    cover: invoiceCover,
    alt: 'Illustration of a scanned vendor invoice with its fields matched to a purchase order',
    desc: 'AI reads vendor invoices and checks every line against its purchase order.',
    pipeline: ['Invoice intake', 'OCR extraction', 'PO reconciliation', 'ERP posting'],
    tech: ['Python', 'FastAPI', 'Document OCR', 'SAP B1 API'],
  },
];

// Flight plan, in timeline seconds (the timeline is scrubbed by scroll, so
// these are proportions, not real time).
const LEAD = 0.3; // before the first card sets off
const GAP = 0.42; // between one card setting off and the next
const FLIGHT = 1.15; // one card's trip across the stage
const TOTAL = LEAD + GAP * (projects.length - 1) + FLIGHT + 0.25;

// Each card leans one way as it comes in and the other as it leaves.
const LEAN = [
  [8, -22],
  [5, -27],
  [10, -19],
  [6, -25],
];

// Fast at the edges, slow through the middle, so a card lingers where it
// can be read.
const linger = (p) => 0.5 + 2.2 * (p - 0.5) ** 3 + 0.45 * (p - 0.5);

// Phones: the cards are dealt onto a pile instead. One timeline second per
// card, after a short hold on the first; each comes to rest at its own lean.
const DEAL_HOLD = 0.2;
const REST = [-3, 2.5, -2, 3];

/**
 * Selected work.
 *
 *   - Wide screens: the section is tall and its stage sticks to the viewport.
 *     Scrolling flies the four project cards across it, right to left, over
 *     one very large word. Hovering a card straightens and lifts it.
 *   - Phones: the stage sticks too, and scrolling deals the cards onto a
 *     pile, each landing over the last. Only the top card takes taps.
 *   - Tablets and reduced motion: the same cards sit upright in a row
 *     (swipeable where it does not fit).
 *   - Everywhere: clicking a card turns it over to show how the system runs.
 *
 * Both faces of every card are in the page at all times, so the text is
 * there for search engines whichever way a card is facing.
 */
const SelectedWork = () => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [flipped, setFlipped] = useState(null);

  const toggle = (id) => (e) => {
    const turnOver = flipped !== id;
    setFlipped(turnOver ? id : null);
    // The face that held keyboard focus is about to go inert: hand the focus
    // to the button on the other face. (detail is 0 for keyboard activation.)
    if (e.detail === 0) {
      const card = e.currentTarget.closest('.work-card');
      requestAnimationFrame(() => card.querySelector(turnOver ? '.work-back button' : '.work-front button')?.focus());
    }
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      const items = gsap.utils.toArray('.work-item', track);
      const mm = gsap.matchMedia();

      // The flight across the stage.
      mm.add(`${LG_UP} and ${MOTION}`, () => {
        const reach = () => track.offsetWidth / 2 + items[0].offsetWidth * 0.9;
        const height = () => track.offsetHeight;

        gsap.set(items, { yPercent: -50 });
        const flight = gsap.timeline({
          defaults: { duration: FLIGHT },
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.5, invalidateOnRefresh: true },
        });
        items.forEach((item, i) => {
          const at = LEAD + i * GAP;
          const [leanIn, leanOut] = LEAN[i % LEAN.length];
          flight
            .fromTo(item, { x: () => reach() }, { x: () => -reach(), ease: linger }, at)
            .fromTo(
              item,
              { y: () => height() * 0.1, rotation: leanIn },
              { y: () => height() * -0.14, rotation: leanOut, ease: 'power1.in' },
              at
            );
        });
        flight.fromTo('.work-word', { xPercent: 4 }, { xPercent: -4, duration: TOTAL, ease: 'none' }, 0);

        // A card reached with the keyboard may be off the stage: scroll to
        // the point where it is in the middle.
        const onFocus = (e) => {
          if (!e.target.matches(':focus-visible')) return;
          const i = items.indexOf(e.target.closest('.work-item'));
          if (i < 0) return;
          const st = flight.scrollTrigger;
          const y = st.start + ((LEAD + i * GAP + FLIGHT / 2) / flight.duration()) * (st.end - st.start);
          if (!scrollToTarget(y)) window.scrollTo(0, y);
        };
        const offFocus = on(track, { focusin: onFocus });

        return () => {
          offFocus();
          gsap.set(items, { clearProps: 'transform' });
        };
      });

      // Under the pointer a card straightens up and comes forward.
      mm.add(`${LG_UP} and ${FINE_MOTION}`, () => {
        const cleanups = items.map((item) => {
          const tilt = item.querySelector('.work-tilt');
          const onEnter = () => {
            gsap.set(item, { zIndex: 5 });
            gsap.to(tilt, {
              rotation: -gsap.getProperty(item, 'rotation'),
              y: -12,
              scale: 1.04,
              duration: 0.6,
              ease: 'power3.out',
              overwrite: true,
            });
          };
          const onLeave = () =>
            gsap.to(tilt, {
              rotation: 0,
              y: 0,
              scale: 1,
              duration: 0.7,
              ease: 'power3.out',
              overwrite: true,
              onComplete: () => gsap.set(item, { clearProps: 'zIndex' }),
            });
          const offHover = on(item, { pointerenter: onEnter, pointerleave: onLeave });
          return () => {
            offHover();
            gsap.killTweensOf(tilt);
            gsap.set(tilt, { clearProps: 'transform' });
            gsap.set(item, { clearProps: 'zIndex' });
          };
        });
        return () => cleanups.forEach((fn) => fn());
      });

      // Phones: scrolling deals the cards onto a pile, one over the other.
      mm.add(`(max-width: 767px) and ${MOTION}`, () => {
        const bars = gsap.utils.toArray('.work-progress span', section);
        gsap.set(items, { yPercent: -50 });
        gsap.set(items[0], { rotation: REST[0] });

        const deal = gsap.timeline({
          defaults: { duration: 1 },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true },
        });
        items.forEach((item, i) => {
          if (i === 0) return;
          const at = DEAL_HOLD + i - 1;
          deal.fromTo(
            item,
            { x: () => track.offsetWidth * 1.05, y: () => track.offsetHeight * 0.16, rotation: 16 },
            { x: 0, y: 0, rotation: REST[i % REST.length], ease: 'power2.out' },
            at
          );
          // The cards already down sink back a little under the new one.
          items.slice(0, i).forEach((under, j) => {
            deal.to(under, { scale: 1 - 0.05 * (i - j), y: -16 * (i - j), ease: 'power2.out' }, at);
          });
        });
        deal.set({}, {}, DEAL_HOLD + items.length - 1 + 0.4);

        // Only the card on top takes taps, and the bars show which one it is.
        const mark = () => {
          const top = gsap.utils.clamp(0, items.length - 1, Math.floor(deal.time() - DEAL_HOLD + 0.55));
          items.forEach((item, i) => (item.style.pointerEvents = i === top ? 'auto' : 'none'));
          bars.forEach((bar, i) => bar.classList.toggle('is-on', i <= top));
        };
        deal.eventCallback('onUpdate', mark);
        mark();

        return () => {
          gsap.set(items, { clearProps: 'transform,pointerEvents' });
          bars.forEach((bar) => bar.classList.remove('is-on'));
        };
      });

      // Tablets: the row of cards rises in on first arrival.
      mm.add(`${MD_UP} and (max-width: 1023px) and ${MOTION}`, () => {
        gsap.from(items, {
          y: 44,
          autoAlpha: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.09,
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: track, start: 'top 85%', once: true },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id="work" data-surface="light" className="work-section surface-light relative z-10">
      <div className="work-pin">
        <div className="container-page">
          <h2 data-split className="h-section relative max-w-[16ch]">
            Systems that solve real business problems.
          </h2>

          {/* Phones only: which card of the pile is on top. */}
          <div aria-hidden="true" className="work-progress">
            {projects.map((project) => (
              <span key={project.id} />
            ))}
          </div>

          <p aria-hidden="true" className="work-word">
            Projects<span>.</span>
          </p>

          <ul ref={trackRef} className="work-track">
            {projects.map((project) => {
              const isFlipped = flipped === project.id;
              return (
                <li key={project.id} className="work-item">
                  <div className="work-tilt">
                    <article className={`work-card ${isFlipped ? 'is-flipped' : ''}`}>
                      <div className={`work-face work-front ${project.tone}`} inert={isFlipped}>
                        <div className="work-cover">
                          <img src={project.cover} alt={project.alt} width="1200" height="900" loading="lazy" decoding="async" />
                        </div>
                        <div className="work-info">
                          <p className="text-[13px] font-medium text-muted">{project.category}</p>
                          <h3 className="mt-1.5 font-display text-[1.45rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink">
                            {project.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-muted">{project.desc}</p>
                          <button
                            type="button"
                            aria-expanded={isFlipped}
                            aria-controls={`work-back-${project.id}`}
                            onClick={toggle(project.id)}
                            className="work-flip"
                          >
                            <span>See the workflow</span>
                            <span className="work-flip-icon">
                              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                            </span>
                          </button>
                        </div>
                      </div>

                      <div id={`work-back-${project.id}`} className={`work-face work-back ${project.tone}`} inert={!isFlipped}>
                        <div className="work-info">
                          <p className="font-display text-[1.45rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink">
                            How it runs
                          </p>
                          <ol className="work-steps">
                            {project.pipeline.map((step, i) => (
                              <li key={step} className="work-step" style={{ '--i': i }}>
                                <span aria-hidden="true" className="work-node">
                                  <Check className="h-3 w-3" strokeWidth={3.2} />
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                          <p className="mt-7 font-mono text-[12.5px] leading-relaxed text-muted">
                            <span className="sr-only">Built with </span>
                            {project.tech.join(', ')}
                          </p>
                          <button type="button" onClick={toggle(project.id)} className="work-flip">
                            <span>Back to the project</span>
                            <span className="work-flip-icon">
                              <Undo2 className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default SelectedWork;
