import { useEffect, useRef } from 'react';

// While `active`, the Escape key calls `onEscape` (always the latest one).
export default function useEscapeKey(active, onEscape) {
  const latest = useRef(onEscape);
  latest.current = onEscape;

  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') latest.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);
}
