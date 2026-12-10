import React from 'react';
import { Check, X } from 'lucide-react';
import Curve from '../common/Curve';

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

const DifferentiationSection = () => {
  return (
    <section id="difference" data-surface="light" className="surface-light relative z-10 py-20 lg:py-28">
      <Curve shape="right" />
      <div className="container-page">
        <h2 data-split className="h-section max-w-[18ch]">
          Built around your business, not a generic template.
        </h2>

        <div role="table" aria-label="Off-the-shelf software compared with Grovix" className="mt-12 lg:mt-16">
          <div role="row" className="hidden md:grid md:grid-cols-[9rem_1fr_1fr] md:gap-x-6 lg:grid-cols-[12rem_1fr_1fr]">
            <span role="columnheader" className="sr-only">
              Area
            </span>
            <span role="columnheader" className="px-6 pb-4 text-sm font-semibold text-muted">
              Off-the-shelf software
            </span>
            <span
              role="columnheader"
              className="rounded-t-2xl bg-surface px-6 pb-4 pt-6 text-sm font-semibold text-accent-ink"
            >
              Grovix
            </span>
          </div>

          {comparisons.map((row, i) => {
            const isLast = i === comparisons.length - 1;
            return (
              <div
                key={row.topic}
                role="row"
                data-reveal
                className="group grid grid-cols-1 border-t border-line py-6 md:grid-cols-[9rem_1fr_1fr] md:gap-x-6 md:py-0 lg:grid-cols-[12rem_1fr_1fr]"
              >
                <div
                  role="rowheader"
                  className="font-display text-xl font-semibold tracking-[-0.015em] text-ink transition-[color,transform] duration-300 ease-out group-hover:translate-x-1.5 group-hover:text-accent-ink md:py-6"
                >
                  {row.topic}
                </div>

                <div role="cell" className="mt-3 flex items-start gap-3 md:mt-0 md:px-6 md:py-6">
                  <X className="mt-1 h-4 w-4 shrink-0 text-muted" strokeWidth={2} aria-hidden="true" />
                  <p className="text-base leading-relaxed text-muted">
                    <span className="font-medium md:sr-only">Off-the-shelf: </span>
                    {row.generic}
                  </p>
                </div>

                <div
                  role="cell"
                  className={`mt-3 flex items-start gap-3 md:mt-0 md:bg-surface md:px-6 md:py-6 ${
                    isLast ? 'md:rounded-b-2xl' : ''
                  }`}
                >
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-accent-ink transition-transform duration-300 ease-out group-hover:scale-125"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  <p className="text-base font-medium leading-relaxed text-ink">
                    <span className="text-accent-ink md:sr-only">Grovix: </span>
                    {row.grovix}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default DifferentiationSection;
