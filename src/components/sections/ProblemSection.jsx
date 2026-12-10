import React from 'react';
import Section from '../common/Section';
import FlowDiagram from './FlowDiagram';

const problems = [
  'Manual processes slow teams down.',
  'Disconnected systems create extra work.',
  'Important data gets trapped across tools.',
  'Growth should not mean more admin staff.',
];

const heading =
  'font-display text-[1.75rem] font-medium leading-[1.16] tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.9rem]';
// The statements themselves: same size, set light so they read as a voice.
const statement =
  'font-statement text-[1.75rem] font-light leading-[1.16] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.9rem]';

// The statements light up word by word as they pass (data-read), then the
// diagram shows what Grovix does about them.
const ProblemSection = () => {
  return (
    <Section id="problem" curve="arch" className="pb-16 pt-20 lg:pb-24 lg:pt-28">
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
          <h3 data-split className={`${heading} mx-auto max-w-[820px]`}>
            We connect the tools you already use.
          </h3>
          <div className="mt-12 lg:mt-20">
            <FlowDiagram />
          </div>
        </div>
      </div>
    </Section>
  );
};

export default ProblemSection;
