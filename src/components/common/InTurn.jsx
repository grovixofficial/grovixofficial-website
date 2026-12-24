import React, { Children, Suspense, use, useLayoutEffect, useMemo } from 'react';
import { nextTask } from '../../lib/turns';

const createGates = (count) =>
  Array.from({ length: count }, () => {
    const gate = {};
    gate.promise = new Promise((resolve) => (gate.open = resolve));
    return gate;
  });

const Turn = ({ gate, onMount, children }) => {
  // On the server every section is written out at once.
  if (typeof window !== 'undefined') use(gate.promise);
  useLayoutEffect(() => onMount(), [onMount]);
  return children;
};

/**
 * Starts its children one after another, each in a task of its own, instead of
 * the whole page in one long one. The build has already written their HTML, so
 * they are on the page from the start; React only takes them over in turn. The
 * order is always top to bottom, which ScrollTrigger needs (the pinned hero
 * moves everything after it). `onDone` runs once the last one is in.
 *
 * Keep the element stable between renders (useMemo): new children would make
 * React take over all the waiting sections at once.
 */
const InTurn = ({ children, onDone }) => {
  const items = Children.toArray(children);
  const count = items.length;
  const turns = useMemo(() => {
    const gates = createGates(count);
    gates[0].open();
    return gates.map((gate, i) => ({
      gate,
      onMount: () => {
        nextTask().then(() => (i + 1 < count ? gates[i + 1].open() : onDone?.()));
      },
    }));
  }, [count, onDone]);

  return items.map((item, i) => (
    <Suspense key={item.key} fallback={null}>
      <Turn {...turns[i]}>{item}</Turn>
    </Suspense>
  ));
};

export default InTurn;
