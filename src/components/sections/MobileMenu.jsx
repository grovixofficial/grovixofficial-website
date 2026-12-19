import React, { useCallback, useEffect, useState } from 'react';
import { CONTACT, NAV_IDS, NAV_LINKS } from '../../config/site';
import { MD_UP } from '../../lib/media';
import { unlockScroll } from '../../lib/scroll';
import useActiveSection from '../../hooks/useActiveSection';
import useEscapeKey from '../../hooks/useEscapeKey';
import useScrollLock from '../../hooks/useScrollLock';
import TalkButton from '../common/TalkButton';

/**
 * Phones only (below 768px): the site menu, kept under the thumb.
 *
 * A small bar floats at the bottom of the screen with a Menu button and the
 * contact button. Menu opens a sheet that grows out of the bar and fills
 * most of the screen with the section links in large type; the bar stays
 * where it is and its button turns into Close.
 */
const MobileMenu = ({ onOpenContact, home = '' }) => {
  const [open, setOpen] = useState(false);
  // The link for the section crossing the middle of the screen is marked.
  const active = useActiveSection(NAV_IDS);

  // Hand scrolling back at once (not after the next render), so a link
  // tapped in the sheet can start its scroll in the same click.
  const close = useCallback(() => {
    unlockScroll();
    setOpen(false);
  }, []);

  // Freeze the page behind the sheet and close it with Escape.
  useScrollLock(open);
  useEscapeKey(open, close);

  // Never leave the page frozen if the screen grows past phone width.
  useEffect(() => {
    const wide = window.matchMedia(MD_UP);
    const onChange = () => wide.matches && close();
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, [close]);

  return (
    <div className="phone-menu md:hidden" data-open={open}>
      <div aria-hidden="true" className="phone-scrim" onClick={close} />

      <div id="phone-menu" className="phone-sheet surface-light" inert={!open}>
        <nav aria-label="Mobile">
          <ul>
            {NAV_LINKS.map((link, i) => (
              <li key={link.id}>
                <a
                  href={`${home}${link.href}`}
                  aria-current={active === link.id ? 'true' : undefined}
                  onClick={close}
                  style={{ '--i': i }}
                  className="phone-link"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className="phone-contact" style={{ '--i': NAV_LINKS.length }}>
          <a href={CONTACT.emailHref}>{CONTACT.email}</a>
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
        </p>
      </div>

      <div className="phone-bar">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="phone-menu"
          onClick={() => (open ? close() : setOpen(true))}
          className="phone-bar-menu"
        >
          <span>{open ? 'Close' : 'Menu'}</span>
          <span aria-hidden="true" className="phone-dots">
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>
        <TalkButton
          plain
          onClick={() => {
            close();
            onOpenContact();
          }}
          className="btn btn-primary gap-1.5 px-5"
        />
      </div>
    </div>
  );
};

export default MobileMenu;
