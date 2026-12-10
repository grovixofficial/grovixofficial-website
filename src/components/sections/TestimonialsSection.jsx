import React from 'react';

// Add a `name` to each entry once the client has agreed to be named; it
// renders above the role.
const testimonials = [
  {
    quote:
      'Grovix mapped our job work and machine workflow, building tailored production tracking with automated WhatsApp dispatch alerts.',
    name: '',
    role: 'Head of Operations',
    industry: 'Manufacturing and job works',
  },
  {
    quote: 'Grovix connected our inventory ledgers and automated payment reminder sequences via WhatsApp.',
    name: '',
    role: 'Managing Director',
    industry: 'Wholesale and logistics',
  },
  {
    quote:
      'Grovix built lightweight mobile apps and two-way connectors that gave our teams live stock visibility on day one.',
    name: '',
    role: 'Supply Chain Director',
    industry: 'Multi-store retail',
  },
];

// Registration mark where the grid lines meet.
const Cross = ({ className }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute h-[11px] w-[11px] transition-transform duration-500 ease-out group-hover:rotate-90 group-hover:scale-125 ${className}`}
  >
    <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-ink/45" />
    <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-ink/45" />
  </span>
);

const cell = 'group relative border-line px-6 py-10 transition-colors duration-300 hover:bg-surface sm:px-10 sm:py-14';

const TestimonialsSection = () => {
  return (
    <section id="testimonials" data-surface="light" className="surface-light relative z-10 pb-36 pt-16 lg:pb-56 lg:pt-24">
      <div className="container-page">
        <div className="grid grid-cols-1 border-y border-line md:grid-cols-2">
          <div className={`${cell} flex items-end`}>
            <Cross className="-left-[6px] -top-[6px] hidden md:block" />
            <Cross className="-bottom-[6px] -left-[6px] hidden md:block" />
            <h2 data-split className="h-section max-w-[10ch]">
              What clients say.
            </h2>
          </div>

          {testimonials.map((item, i) => (
            <figure
              key={item.role}
              data-reveal
              className={`${cell} border-t ${i === 0 ? 'md:border-l md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''}`}
            >
              {i === 0 && <Cross className="-right-[6px] -top-[6px] hidden md:block" />}
              {i === 2 && <Cross className="-left-[6px] -top-[6px] hidden md:block" />}
              {i === 2 && <Cross className="-bottom-[6px] -right-[6px] hidden md:block" />}
              <blockquote className="max-w-[40ch] text-lg leading-relaxed text-ink sm:text-xl">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-7 text-[15px] leading-snug">
                {item.name && <span className="block font-display text-lg font-semibold text-ink">{item.name}</span>}
                <span className={item.name ? 'text-muted' : 'font-display text-lg font-semibold text-ink'}>
                  {item.role}
                </span>
                <span className="block text-accent-ink">{item.industry}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
