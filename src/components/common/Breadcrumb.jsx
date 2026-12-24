import React from 'react';

/** The path to this page: `links` are { name, href }, `current` is its name. */
const Breadcrumb = ({ links, current }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
      {links.map((link) => (
        <React.Fragment key={link.href}>
          <li>
            <a href={link.href} className="link-line hover:text-ink">
              {link.name}
            </a>
          </li>
          <li aria-hidden="true">/</li>
        </React.Fragment>
      ))}
      <li aria-current="page" className="text-ink">
        {current}
      </li>
    </ol>
  </nav>
);

export default Breadcrumb;
