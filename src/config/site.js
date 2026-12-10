import { CONTACT as details } from '../../site.config.js';

// Section links, shared by the header, the phone menu and the footer.
export const NAV_LINKS = [
  { label: 'Services', href: '#services', id: 'services' },
  { label: 'Solutions', href: '#problem', id: 'problem' },
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Approach', href: '#approach', id: 'approach' },
  { label: 'About', href: '#about', id: 'about' },
];

export const NAV_IDS = NAV_LINKS.map((link) => link.id);

export const CONTACT = {
  ...details,
  emailHref: `mailto:${details.email}`,
  phoneHref: `tel:${details.phoneDial}`,
};

// One label for the one contact action, wherever it appears.
export const TALK_LABEL = "Let's talk";
