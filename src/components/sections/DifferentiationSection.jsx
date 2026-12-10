import React, { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { Check, ChevronsLeftRight, X } from 'lucide-react';
import { MOTION } from '../../lib/media';
import Section from '../common/Section';

const comparisons = [
  {
    topic: 'Fit',
    generic: 'Your team adapts to the software.',
    grovix: 'Software mapped to your workflows.',
  },
  {
    topic: 'Integrations',
    generic: 'Closed data and costly connectors.',
    grovix: 'Tally, SAP Business One (SAP B1) and spreadsheets connected.',
  },
  {
    topic: 'AI',
    generic: 'Generic chatbots and untested plugins.',
    grovix: 'AI where it is reliable: OCR and document intake.',
  },
  {
    topic: 'Support',
    generic: 'The vendor moves on after delivery.',
    grovix: 'Ongoing engineering as you grow.',
  },
];

const clamp = gsap.utils.clamp(0, 100);

/**
 * Off-the-shelf software against Grovix, as one panel with a dividing line.
 *
 * Left of the line is the Grovix answer for each area, right of it the
 * off-the-shelf one. The panel arrives as off-the-shelf; scrolling it up
 * the screen carries the line across and rewrites every row to Grovix.
 * After that the line is the visitor's: drag the handle (or tap along its
 * track, or use the arrow keys) to compare.
 *
 * Every block of the panel holds both versions in the same grid cell and
 * clips the off-the-shelf one at --split, so the two always line up and
 * both stay in the page for screen readers and search engines.
 */
const DifferentiationSection = () => {
  const panelRef = useRef(null);
  const knobRef = useRef(null);
  const pos = useRef({ v: 100 }); // share of the panel showing Grovix, 0 to 100
  const goal = useRef(100);
  const sweep = useRef(null); // the scroll-driven tween, until the visitor takes over
  const dragging = useRef(false);

  const render = () => {
    const v = pos.current.v;
    panelRef.current.style.setProperty('--split', `${v}%`);
    knobRef.current.setAttribute('aria-valuenow', Math.round(v));
  };

  // Eases the line to a new place. The goal is kept so that key presses add
  // up even while the line is still on its way.
  const moveTo = (v, duration = 0.3) => {
    goal.current = clamp(v);
    gsap.to(pos.current, { v: goal.current, duration, ease: 'power3.out', overwrite: true, onUpdate: render });
  };

  // From here on the line follows the visitor, not the scroll.
  const takeOver = () => {
    if (sweep.current) goal.current = pos.current.v;
    sweep.current?.scrollTrigger?.kill();
    sweep.current?.kill();
    sweep.current = null;
  };

  const toX = (clientX) => {
    const box = panelRef.current.getBoundingClientRect();
    moveTo(((clientX - box.left) / box.width) * 100, 0.25);
  };

  const onPointerDown = (e) => {
    takeOver();
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    toX(e.clientX);
  };
  const onPointerMove = (e) => dragging.current && toX(e.clientX);
  const onPointerUp = () => (dragging.current = false);

  const onKeyDown = (e) => {
    const step = { ArrowLeft: -8, ArrowDown: -8, ArrowRight: 8, ArrowUp: 8, Home: -100, End: 100 }[e.key];
    if (!step) return;
    e.preventDefault();
    takeOver();
    moveTo(goal.current + step);
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        pos.current.v = 0;
        render();
        sweep.current = gsap.to(pos.current, {
          v: 100,
          ease: 'none',
          onUpdate: render,
          scrollTrigger: { trigger: panelRef.current, start: 'top 74%', end: 'top 20%', scrub: 0.6 },
        });
        return () => {
          takeOver();
          pos.current.v = 100;
          render();
        };
      });
    },
    { scope: panelRef }
  );

  return (
    <Section id="difference" curve="right" className="py-20 lg:py-28">
      <div className="container-page">
        <h2 data-split className="h-section max-w-[18ch]">
          Built around your business, not a generic template.
        </h2>

        <div ref={panelRef} data-reveal className="split-panel mt-10 lg:mt-16">
          <div className="split-block">
            <h3 className="split-layer split-label surface-accent">Grovix</h3>
            <h3 className="split-layer split-over split-label surface-light">Off-the-shelf software</h3>
          </div>

          <ul>
            {comparisons.map((row) => (
              <li key={row.topic} className="split-block">
                <div className="split-layer split-row surface-accent">
                  <span className="split-topic">{row.topic}</span>
                  <p className="split-claim">
                    <span aria-hidden="true" className="split-mark">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <span>
                      <span className="sr-only">Grovix: </span>
                      {row.grovix}
                    </span>
                  </p>
                </div>
                <div className="split-layer split-over split-row surface-light">
                  <span aria-hidden="true" className="split-topic">
                    {row.topic}
                  </span>
                  <p className="split-claim">
                    <span aria-hidden="true" className="split-mark">
                      <X className="h-3.5 w-3.5" strokeWidth={2.6} />
                    </span>
                    <span>
                      <span className="sr-only">Off-the-shelf software: </span>
                      {row.generic}
                    </span>
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {/* The handle's track. A press anywhere along it moves the line there. */}
          <div
            className="split-block split-rail"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <p aria-hidden="true" className="split-layer split-hint surface-accent">
              Drag to compare
            </p>
            <p aria-hidden="true" className="split-layer split-over split-hint surface-light">
              Drag to compare
            </p>
            <span
              ref={knobRef}
              role="slider"
              tabIndex={0}
              aria-label="How much of the comparison shows Grovix instead of off-the-shelf software"
              aria-orientation="horizontal"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={100}
              onKeyDown={onKeyDown}
              className="split-knob"
            >
              <ChevronsLeftRight className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            </span>
          </div>

          <span aria-hidden="true" className="split-divider" />
        </div>
      </div>
    </Section>
  );
};

export default DifferentiationSection;
