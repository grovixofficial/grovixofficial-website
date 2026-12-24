import React, { useEffect } from 'react';
import useContactDialog, { loadContactModal } from '../../hooks/useContactDialog';
import CTASection from '../sections/CTASection';
import Footer from '../sections/Footer';
import Header from '../sections/Header';
import MobileMenu from '../sections/MobileMenu';

export const HOME = '/';

/**
 * The frame of every page other than the home page: header, phone menu,
 * closing call to action, footer and contact form. `children` is a function
 * that gets `openContact`.
 *
 * These pages are mostly reached from a search result, so the text is in the
 * HTML and shows at once: no opening sequence, no smooth-scroll library and
 * nothing hidden until a script runs.
 */
const SubPage = ({ children }) => {
  const { openContact, contactDialog } = useContactDialog();

  // Have the form ready by the time someone reaches for it.
  useEffect(() => {
    const timer = setTimeout(loadContactModal, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="surface-light relative min-h-[100dvh] overflow-x-clip">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header onOpenContact={openContact} home={HOME} />
      <MobileMenu onOpenContact={openContact} home={HOME} />

      <div aria-hidden="true" className="guide-line left-[calc((100vw-1240px)/2)]" />
      <div aria-hidden="true" className="guide-line right-[calc((100vw-1240px)/2)]" />

      <main id="main-content">
        {children(openContact)}
        <CTASection onOpenContact={openContact} />
      </main>

      <Footer onOpenContact={openContact} home={HOME} />
      {contactDialog}
    </div>
  );
};

export default SubPage;
