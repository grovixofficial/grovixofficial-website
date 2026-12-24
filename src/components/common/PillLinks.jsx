import React from 'react';
import { ArrowUpRight } from 'lucide-react';

/** A wrapping row of links to other pages: `links` are { name, href }. */
const PillLinks = ({ links }) => (
  <ul className="mt-6 flex flex-wrap gap-2.5">
    {links.map((item) => (
      <li key={item.href}>
        <a
          href={item.href}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2.5 text-[15px] font-medium text-ink transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink/40"
        >
          {item.name}
          <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        </a>
      </li>
    ))}
  </ul>
);

export default PillLinks;
