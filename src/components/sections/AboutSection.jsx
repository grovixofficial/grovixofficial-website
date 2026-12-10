import React from 'react';
import Curve from '../common/Curve';

const principles = [
  {
    title: 'Built around your team',
    desc: 'We study how your staff already works.',
  },
  {
    title: 'No rip-and-replace',
    desc: 'Tally and SAP Business One (SAP B1) stay. We connect them.',
  },
  {
    title: 'Engineers, not salespeople',
    desc: 'You talk to the people who build your system.',
  },
];

const AboutSection = () => {
  return (
    <section id="about" data-surface="dark" className="surface-dark relative z-10 pb-36 pt-20 lg:pb-56 lg:pt-28">
      <Curve shape="dome" />
      <div className="container-page">
        <h2 data-split className="h-section max-w-[16ch]">
          Technology should make business simpler.
        </h2>

        <p
          data-read
          className="mt-10 max-w-[30ch] font-display text-[1.7rem] font-medium leading-[1.25] tracking-[-0.02em] text-ink sm:text-4xl lg:mt-16 lg:max-w-[32ch] lg:text-5xl lg:leading-[1.18]"
        >
          Grovix builds practical digital systems for businesses that want less manual work, connected tools and
          smoother operations.
        </p>

        <dl className="mt-14 lg:mt-20">
          {principles.map((principle) => (
            <div
              key={principle.title}
              data-reveal
              className="grid grid-cols-1 gap-2 border-t border-line py-6 md:grid-cols-12 md:gap-8 md:py-7"
            >
              <dt className="font-display text-xl font-semibold tracking-[-0.015em] text-ink md:col-span-4">
                {principle.title}
              </dt>
              <dd className="max-w-[56ch] text-base leading-relaxed text-muted md:col-span-8">{principle.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default AboutSection;
