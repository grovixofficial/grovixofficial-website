import React from 'react';
import Curve from '../common/Curve';
import FlowDiagram from './FlowDiagram';

const problems = [
  'Manual processes slow teams down.',
  'Disconnected systems create extra work.',
  'Important data gets trapped across tools.',
  'Growth should not mean more admin staff.',
];

const statement =
  'font-display text-[1.75rem] font-medium leading-[1.16] tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.9rem]';

// The statements light up word by word as they pass (data-read), then the
// diagram shows what Grovix does about them.
const ProblemSection = () => {
  return (
    <section id="problem" data-surface="light" className="surface-light relative z-10 pb-16 pt-20 lg:pb-24 lg:pt-28">
      <Curve />
      <div className="container-page">
        <div className="mx-auto max-w-[820px]">
          <h2 data-read className={statement}>
            Your business shouldn't depend on repetitive work.
          </h2>

          <ul className="mt-10 space-y-6 lg:mt-14 lg:space-y-8">
            {problems.map((problem) => (
              <li key={problem}>
                <h3 data-read className={`${statement} text-muted`}>
                  {problem}
                </h3>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-24 lg:mt-36">
          <h3 data-split className={`${statement} mx-auto max-w-[820px]`}>
            We connect the tools you already use.
          </h3>
          <div className="mt-12 lg:mt-20">
            <FlowDiagram />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
