// Adds several listeners to one target and returns the function that removes
// them: on(el, { pointermove: onMove, pointerleave: onLeave }).
export const on = (target, handlers) => {
  const list = Object.entries(handlers);
  list.forEach(([type, fn]) => target.addEventListener(type, fn));
  return () => list.forEach(([type, fn]) => target.removeEventListener(type, fn));
};

// A new element with inline styles, for the short-lived layers that full-screen
// transitions draw: el('div', { position: 'fixed' }).
export const el = (tag, styles = {}) => {
  const node = document.createElement(tag);
  Object.assign(node.style, styles);
  return node;
};
