import React from 'react';
import {
  siCloudflare,
  siDocker,
  siFastapi,
  siGooglegemini,
  siMongodb,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siSap,
  siTypescript,
  siWhatsapp,
} from 'simple-icons';

// Official brand marks from the simple-icons package. Each one carries the
// brand's own colour (icon.hex): the logo rests in the text colour and turns
// to its real colour on hover. See .tech-logo in index.css.
const technologies = [
  { name: 'React', icon: siReact },
  { name: 'TypeScript', icon: siTypescript },
  { name: 'Node.js', icon: siNodedotjs },
  { name: 'Python', icon: siPython },
  { name: 'FastAPI', icon: siFastapi },
  { name: 'PostgreSQL', icon: siPostgresql },
  { name: 'MongoDB', icon: siMongodb },
  { name: 'SAP Business One (SAP B1)', icon: siSap },
  { name: 'WhatsApp Cloud API', icon: siWhatsapp },
  { name: 'Google Gemini', icon: siGooglegemini },
  { name: 'Docker', icon: siDocker },
  { name: 'Cloudflare', icon: siCloudflare },
];

const TechnologySection = () => {
  return (
    <section id="tech" data-surface="light" className="surface-light relative z-10 pb-36 pt-4 lg:pb-56 lg:pt-8">
      <div className="container-page border-t border-line pt-20 lg:pt-28">
        <h2 data-split className="h-section max-w-[16ch]">
          Technology that fits the problem.
        </h2>
        <ul className="mt-12 grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-3 lg:mt-16 lg:grid-cols-4 lg:gap-y-9">
          {technologies.map((tech) => (
            <li
              key={tech.name}
              data-reveal
              style={{ '--brand': `#${tech.icon.hex}` }}
              className="group flex items-center gap-3.5"
            >
              <svg
                viewBox="0 0 24 24"
                className="tech-logo h-7 w-7 shrink-0 group-hover:-translate-y-1 group-hover:scale-110"
                aria-hidden="true"
              >
                <path d={tech.icon.path} />
              </svg>
              <span className="text-base font-medium text-ink transition-transform duration-300 ease-out group-hover:translate-x-1">
                {tech.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TechnologySection;
