// Adds several listeners to one target and returns the function that removes
// them: on(el, { pointermove: onMove, pointerleave: onLeave }).
export const on = (target, handlers) => {
  const list = Object.entries(handlers);
  list.forEach(([type, fn]) => target.addEventListener(type, fn));
  return () => list.forEach(([type, fn]) => target.removeEventListener(type, fn));
};
