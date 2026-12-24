import React from 'react';

/**
 * A project cover: small WebP files for small screens, the JPEG for browsers
 * without WebP. `display: contents` on <picture> and `display: none` on
 * <source> leave the <img> the only box the layout sees, so it sizes and sits
 * in a grid exactly as a bare <img> would.
 *
 * `sizes` says how wide the image shows, so the browser picks the right file.
 */
const CoverImage = ({ project, sizes, alt = project.alt, ...img }) => (
  <picture className="contents">
    <source type="image/webp" srcSet={project.coverSet} sizes={sizes} className="hidden" />
    <img src={project.cover} alt={alt} width="1200" height="900" decoding="async" {...img} />
  </picture>
);

export default CoverImage;
