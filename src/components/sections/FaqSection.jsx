import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';

gsap.registerPlugin(SplitText, useGSAP);

const questions = [
  {
    q: 'Do we have to replace Tally or SAP Business One (SAP B1)?',
    a: 'No. We connect Tally and SAP B1 to automated workflows. Nothing gets ripped out.',
  },
  {
    q: 'How does a project start?',
    a: 'With a free 30-minute workflow review, before any code is written.',
  },
  {
    q: 'Who will we work with?',
    a: 'Directly with the engineers who design and build your system.',
  },
  {
    q: 'What happens after launch?',
    a: 'We train your staff, monitor the system and keep adding features.',
  },
];

// The same questions as structured data, so search engines and AI assistants
// get every answer, not only the one that is open.
const faqSchema = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: questions.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

/**
 * Common questions as a short conversation: pick a question and the answer
 * is written out underneath.
 */
const FaqSection = ({ onOpenContact }) => {
  const [active, setActive] = useState(0);
  const threadRef = useRef(null);
  const item = questions[active];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.faq-question', { autoAlpha: 0, y: 14, scale: 0.96, duration: 0.35, ease: 'power3.out' });
        const split = SplitText.create('.faq-answer', { type: 'words', aria: 'none' });
        gsap.from(split.words, { autoAlpha: 0, duration: 0.2, ease: 'none', stagger: 0.028, delay: 0.3 });
        return () => split.revert();
      });
    },
    { scope: threadRef, dependencies: [active], revertOnUpdate: true }
  );

  return (
    <section id="faq" data-surface="light" className="surface-light relative z-10 pb-36 pt-4 lg:pb-56 lg:pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema }} />
      <div className="container-page border-t border-line pt-20 lg:pt-28">
        <div className="mx-auto max-w-[820px]">
          <h2 data-split className="h-section">
            What people usually ask.
          </h2>

          <ul className="mt-10 flex flex-wrap gap-2.5 lg:mt-12">
            {questions.map((question, i) => (
              <li key={question.q}>
                <button
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  className={`rounded-full border px-4 py-2.5 text-left text-[15px] font-medium transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] ${
                    i === active
                      ? 'border-accent bg-accent text-on-accent'
                      : 'border-line bg-surface text-ink hover:-translate-y-0.5 hover:border-ink/40'
                  }`}
                >
                  {question.q}
                </button>
              </li>
            ))}
          </ul>

          {/* The answer is keyed so React swaps the element; SplitText rewrites its contents. */}
          <div ref={threadRef} aria-live="polite" className="mt-10 min-h-[11rem] sm:min-h-[9rem]">
            <p className="faq-question ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-sunken px-5 py-3 text-[15px] font-medium text-ink">
              {item.q}
            </p>
            <p key={item.q} className="faq-answer mt-5 max-w-[34ch] font-display text-2xl font-medium leading-[1.25] tracking-[-0.02em] text-ink sm:max-w-[40ch] sm:text-[1.7rem]">
              {item.a}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-8">
            <p className="text-base text-muted">Have a question that is not here?</p>
            <button type="button" onClick={onOpenContact} className="link-line inline-flex items-center gap-1.5 text-base font-semibold text-accent-ink">
              Let's talk
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
