import React from 'react';
import Curve from './Curve';

const SURFACE = {
  light: 'surface-light',
  dark: 'surface-dark',
  accent: 'surface-accent',
};

/**
 * One colour block of the page. `surface` picks its colours (and tells the
 * header what is behind it); `curve` adds the hill that rises over the block
 * above; `className` carries the block's own spacing.
 */
const Section = ({ ref, id, surface = 'light', curve, className = '', children }) => (
  <section ref={ref} id={id} data-surface={surface} className={`${SURFACE[surface]} relative z-10 ${className}`}>
    {curve && <Curve shape={curve} />}
    {children}
  </section>
);

export default Section;
