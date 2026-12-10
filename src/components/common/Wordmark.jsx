import React from 'react';

/**
 * The grovix wordmark with its cobalt dot, matching the lockup the intro
 * animation lands on. Size it with a text-* class.
 */
const Wordmark = ({ className = '' }) => (
  <span
    className={`wordmark inline-flex items-baseline font-display font-extrabold leading-none tracking-[-0.04em] text-ink ${className}`}
  >
    grovix
    <span aria-hidden="true" className="wordmark-dot ml-[0.08em] inline-block h-[0.2em] w-[0.2em] rounded-full bg-accent" />
  </span>
);

export default Wordmark;
