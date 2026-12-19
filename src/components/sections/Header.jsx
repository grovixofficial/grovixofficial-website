import React, { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '../../lib/gsap';
import { NAV_IDS, NAV_LINKS } from '../../config/site';
import useActiveSection from '../../hooks/useActiveSection';
import TalkButton from '../common/TalkButton';
import Wordmark from '../common/Wordmark';

// Height of the header, and the line just inside it that we sample to find
// out which colour block is underneath.
const PROBE_Y = 32;

// On phones the header is the wordmark alone: the menu and the contact
// button live in the bar at the bottom of the screen (MobileMenu.jsx).
// `home` is the address of the home page, for pages other than it.
const Header = ({ onOpenContact, home = '' }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [surface, setSurface] = useState('dark');
  const [clear, setClear] = useState(true);
  const [hidden, setHidden] = useState(false);
  const progressRef = useRef(null);
  // The nav link for the section crossing the middle of the screen is marked.
  const activeSection = useActiveSection(NAV_IDS);

  // The page is made of light, dark and cobalt blocks. As you scroll, the
  // header takes the colours of whichever block is behind it.
  useEffect(() => {
    const check = (self) => {
      setIsScrolled(window.scrollY > 8);
      // Out of the way while reading down, back as soon as you scroll up.
      if (self?.direction) setHidden(self.direction === 1 && window.scrollY > window.innerHeight);
      if (self && progressRef.current) progressRef.current.style.transform = `scaleX(${self.progress})`;
      const stack = document.elementsFromPoint(window.innerWidth / 2, PROBE_Y);
      for (const el of stack) {
        const block = el.closest('[data-surface]');
        if (block) {
          setSurface(block.dataset.surface);
          // A block can ask the header to stay see-through (the pinned hero).
          setClear(block.dataset.header === 'clear');
          break;
        }
      }
    };

    const trigger = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: check, onRefresh: check });
    check();
    return () => trigger.kill();
  }, []);

  const solid = isScrolled && !clear;
  const tucked = hidden && !clear;

  return (
    <header
      className={`surface-${surface} fixed inset-x-0 top-0 z-40 h-16 border-b transition-[background-color,border-color,color,transform] duration-300 ${
        tucked ? '-translate-y-full' : ''
      } ${
        solid ? 'border-line/70 !bg-page/80 backdrop-blur-md' : 'border-transparent !bg-transparent'
      }`}
    >
      <div className="container-page flex h-full items-center justify-between gap-6">
        <a href={home || '#'} aria-label="Grovix home" className="shrink-0">
          <Wordmark className="text-[26px] transition-colors duration-300" />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`${home}${link.href}`}
              aria-current={activeSection === link.id ? 'true' : undefined}
              className={`link-line text-[15px] font-medium ${
                activeSection === link.id ? 'text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <TalkButton onClick={onOpenContact} className="btn btn-primary hidden h-10 px-5 md:inline-flex" />
      </div>

      {/* How far down the page you are. */}
      <span
        ref={progressRef}
        aria-hidden="true"
        className="absolute bottom-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-accent-ink"
      />
    </header>
  );
};

export default Header;
