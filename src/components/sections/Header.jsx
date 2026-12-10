import React, { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Wordmark from '../common/Wordmark';

const navLinks = [
  { label: 'Services', href: '#services', id: 'services' },
  { label: 'Solutions', href: '#problem', id: 'problem' },
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Approach', href: '#approach', id: 'approach' },
  { label: 'About', href: '#about', id: 'about' },
];

// Height of the header, and the line just inside it that we sample to find
// out which colour block is underneath.
const PROBE_Y = 32;

const Header = ({ onOpenContact }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [surface, setSurface] = useState('dark');
  const [clear, setClear] = useState(true);
  const [hidden, setHidden] = useState(false);
  const progressRef = useRef(null);
  const [activeSection, setActiveSection] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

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

  // Highlight the nav link for the section crossing the middle of the screen.
  useEffect(() => {
    const sections = navLinks.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const visible = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });
        const current = navLinks.find((l) => visible.has(l.id));
        setActiveSection(current ? current.id : '');
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Freeze the page behind the mobile menu and close it with Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    window.__lenis?.stop();

    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);

    return () => {
      html.style.overflow = prevOverflow;
      window.__lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const activeSurface = menuOpen ? 'light' : surface;
  const solid = (isScrolled && !clear) || menuOpen;
  const tucked = hidden && !clear && !menuOpen;

  return (
    <>
      <header
        className={`surface-${activeSurface} fixed inset-x-0 top-0 z-40 h-16 border-b transition-[background-color,border-color,color,transform] duration-300 ${
          tucked ? '-translate-y-full' : ''
        } ${
          solid ? 'border-line/70 !bg-page/80 backdrop-blur-md' : 'border-transparent !bg-transparent'
        }`}
      >
        <div className="container-page flex h-full items-center justify-between gap-6">
          <a href="#" aria-label="Grovix home" className="shrink-0" onClick={() => setMenuOpen(false)}>
            <Wordmark className="text-[26px] transition-colors duration-300" />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                aria-current={activeSection === link.id ? 'true' : undefined}
                className={`link-line text-[15px] font-medium ${
                  activeSection === link.id ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button type="button" onClick={onOpenContact} className="btn btn-primary hidden h-10 px-5 md:inline-flex">
            <span className="btn-roll">
              <span>Let's talk</span>
            </span>
            <ArrowUpRight className="btn-arrow h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X className="h-6 w-6" strokeWidth={2} /> : <Menu className="h-6 w-6" strokeWidth={2} />}
          </button>
        </div>

        {/* How far down the page you are. */}
        <span
          ref={progressRef}
          aria-hidden="true"
          className="absolute bottom-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-accent-ink"
        />
      </header>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="surface-light fixed inset-x-0 bottom-0 top-16 z-[45] flex flex-col justify-between overflow-y-auto px-5 pb-8 pt-6 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line py-4 font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-10 space-y-4">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenContact();
              }}
              className="btn btn-primary w-full"
            >
              Let's talk
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <a href="mailto:grovixoffical@gmail.com" className="block text-center text-sm text-muted">
              grovixoffical@gmail.com
            </a>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
