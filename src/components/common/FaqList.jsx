import React from 'react';

/** Questions with their answers open, so both are on the page for search. */
const FaqList = ({ faqs }) => (
  <dl className="mt-10 max-w-[760px] lg:mt-14">
    {faqs.map((faq) => (
      <div key={faq.q} className="border-t border-line py-7 last:pb-0">
        <dt>
          <h3 className="font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink">{faq.q}</h3>
        </dt>
        <dd className="mt-3 max-w-[65ch] text-base leading-relaxed text-muted">{faq.a}</dd>
      </div>
    ))}
  </dl>
);

export default FaqList;
