import React, { useRef, useState } from 'react';
import { gsap, ScrollTrigger, SplitText, useGSAP } from '../../lib/gsap';
import { MOTION } from '../../lib/media';
import { el } from '../../lib/dom';
import Section from '../common/Section';
import TalkButton from '../common/TalkButton';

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
 * The first time the thread scrolls into view it plays as a chat: the
 * question is typed out letter by letter with a cursor, Grovix "is typing",
 * then the answer is written out. Built on a paused timeline so the thread
 * waits, empty, until it is on screen.
 */
const firstPlay = (thread, done) => {
  const bubble = thread.querySelector('.faq-question');
  const dots = thread.querySelector('.faq-typing');
  const question = SplitText.create(bubble, { type: 'words,chars', aria: 'none' });
  const answer = SplitText.create(thread.querySelector('.faq-answer'), { type: 'words', aria: 'none' });
  const caret = el('span');
  caret.className = 'faq-caret';
  caret.setAttribute('aria-hidden', 'true');

  // The fromTo hides the bubble straight away (it renders its start state on
  // creation), and reverting it puts the bubble back untouched.
  gsap.set([...question.chars, ...answer.words], { autoAlpha: 0 });
  bubble.prepend(caret);

  const tl = gsap.timeline({ paused: true, onComplete: done });
  tl.fromTo(bubble, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out', immediateRender: true });

  // Typing at a human pace: a little uneven, a beat longer after a space or
  // a punctuation mark. The cursor moves along behind each letter.
  let at = 0.35;
  question.chars.forEach((char) => {
    tl.set(char, { autoAlpha: 1, onComplete: () => char.after(caret) }, at);
    at += 0.022 + Math.random() * 0.03 + (/[\s,?()]/.test(char.textContent) ? 0.05 : 0);
  });
  tl.call(() => caret.remove(), null, at + 0.35);

  // Grovix is typing, then answers.
  tl.to(dots, { autoAlpha: 1, duration: 0.2 }, at + 0.45)
    .to(dots, { autoAlpha: 0, duration: 0.15 }, '+=0.9')
    .to(answer.words, { autoAlpha: 1, duration: 0.2, ease: 'none', stagger: 0.04 });

  // A jump straight past the section (a link to the footer, say) fires this
  // too; then there is no one to watch, so it settles at the end at once.
  ScrollTrigger.create({
    trigger: thread,
    start: 'top 78%',
    once: true,
    onEnter: () => (thread.getBoundingClientRect().bottom < 0 ? tl.progress(1) : tl.play()),
  });

  return () => {
    caret.remove();
    question.revert();
    answer.revert();
  };
};

/**
 * Common questions as a short conversation: pick a question and the answer
 * is written out underneath. The first question plays itself out once, when
 * the section first comes into view.
 */
const FaqSection = ({ onOpenContact }) => {
  const [active, setActive] = useState(0);
  const threadRef = useRef(null);
  const played = useRef(false);
  const item = questions[active];

  useGSAP(
    () => {
      // Picking a question before the first play has run skips it.
      if (active !== 0) played.current = true;
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        if (!played.current) {
          return firstPlay(threadRef.current, () => {
            played.current = true;
          });
        }
        gsap.from('.faq-question', { autoAlpha: 0, y: 14, scale: 0.96, duration: 0.35, ease: 'power3.out' });
        const split = SplitText.create('.faq-answer', { type: 'words', aria: 'none' });
        gsap.from(split.words, { autoAlpha: 0, duration: 0.2, ease: 'none', stagger: 0.028, delay: 0.3 });
        return () => split.revert();
      });
    },
    { scope: threadRef, dependencies: [active], revertOnUpdate: true }
  );

  return (
    <Section id="faq" className="pb-36 pt-4 lg:pb-56 lg:pt-8">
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

          {/* Question and answer are keyed so React swaps the elements;
              SplitText rewrites their contents. */}
          <div ref={threadRef} aria-live="polite" className="mt-10 min-h-[11rem] sm:min-h-[9rem]">
            <p key={item.q} className="faq-question ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-sunken px-5 py-3 text-[15px] font-medium text-ink">
              {item.q}
            </p>
            <div className="relative mt-5">
              <p key={item.q} className="faq-answer max-w-[34ch] font-statement text-2xl font-light leading-[1.25] tracking-[-0.015em] text-ink sm:max-w-[40ch] sm:text-[1.7rem]">
                {item.a}
              </p>
              {/* "Grovix is typing", shown only during the first play. */}
              <span
                aria-hidden="true"
                className="faq-typing invisible absolute left-0 top-0 flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-sunken px-4 py-3.5 opacity-0"
              >
                <span />
                <span />
                <span />
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-8">
            <p className="text-base text-muted">Have a question that is not here?</p>
            <TalkButton
              plain
              onClick={onOpenContact}
              className="link-line inline-flex items-center gap-1.5 text-base font-semibold text-accent-ink"
            />
          </div>
        </div>
      </div>
    </Section>
  );
};

export default FaqSection;
