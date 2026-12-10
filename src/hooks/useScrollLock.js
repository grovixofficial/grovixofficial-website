import { useEffect } from 'react';
import { lockScroll } from '../lib/scroll';

// While `active`, the page behind a menu or dialog does not scroll.
export default function useScrollLock(active) {
  useEffect(() => (active ? lockScroll() : undefined), [active]);
}
