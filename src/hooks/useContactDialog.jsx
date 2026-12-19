import React, { Suspense, lazy, useCallback, useState } from 'react';

// The contact form is not needed to show a page, so it is fetched on its own:
// in the background with `loadContactModal`, or on the first click.
export const loadContactModal = () => import('../components/sections/ContactModal');
const ContactModal = lazy(loadContactModal);

/**
 * The contact form for a page: `openContact` opens it, `contactDialog` is the
 * element to render. Once opened the form stays mounted, so a half-written
 * message survives closing and reopening it.
 */
export default function useContactDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [used, setUsed] = useState(false);

  const openContact = useCallback(() => {
    setUsed(true);
    setIsOpen(true);
  }, []);
  const closeContact = useCallback(() => setIsOpen(false), []);

  const contactDialog = used && (
    <Suspense fallback={null}>
      <ContactModal isOpen={isOpen} onClose={closeContact} />
    </Suspense>
  );

  return { openContact, contactDialog };
}
