import React, { useEffect, useRef, useState } from 'react';
import { prefersStill } from '../../lib/media';
import Section from '../common/Section';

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

/**
 * Client quotes.
 *
 *   - 768px and up: a two-by-two grid with the headline in the first cell.
 *   - Phones: the quotes become cards in a sideways row that snaps to each
 *     one, with three bars underneath that show (and jump to) the position.
 */
const TestimonialsSection = () => {
  const trackRef = useRef(null);
  const [current, setCurrent] = useState(0);

  // Follow the swipe: the bar for the card nearest the middle lights up.
  useEffect(() => {
    const track = trackRef.current;
    const cards = [...track.children];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => entry.isIntersecting && setCurrent(cards.indexOf(entry.target)));
      },
      { root: track, threshold: 0.6 }
    );
    cards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const goTo = (i) => {
    const track = trackRef.current;
    const el = track.children[i];
    track.scrollTo({
      left: el.offsetLeft - track.offsetLeft - (track.clientWidth - el.offsetWidth) / 2,
      behavior: prefersStill() ? 'auto' : 'smooth',
    });
  };

  return (
    <Section id="testimonials" className="pb-36 pt-16 lg:pb-56 lg:pt-24">
      <div className="container-page">
        <div className="grid grid-cols-1 border-line md:grid-cols-2 md:border-y">
          <div className="group relative flex items-end border-line pb-8 transition-colors duration-300 md:px-10 md:py-14 md:hover:bg-surface">
            <Cross className="-left-[6px] -top-[6px] hidden md:block" />
            <Cross className="-bottom-[6px] -left-[6px] hidden md:block" />
            <h2 data-split className="h-section max-w-[10ch]">
              What clients say.
            </h2>
          </div>

          {/* On phones this is the swipe row; from 768px it dissolves and the
              quotes sit straight in the grid. */}
          <div ref={trackRef} className="quotes-track md:contents">
            {testimonials.map((item, i) => (
              <figure
                key={item.role}
                data-reveal
                className={`${cell} ${i === 0 ? 'md:border-l' : 'md:border-t'} ${i === 2 ? 'md:border-l' : ''}`}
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

          {/* Phones only: where you are in the row. */}
          <div className="mt-3 flex gap-1.5 md:hidden">
            {testimonials.map((item, i) => (
              <button
                key={item.role}
                type="button"
                aria-label={`Show quote ${i + 1} of ${testimonials.length}`}
                aria-current={i === current ? 'true' : undefined}
                onClick={() => goTo(i)}
                className="quotes-bar"
              >
                <span />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};

export default TestimonialsSection;
