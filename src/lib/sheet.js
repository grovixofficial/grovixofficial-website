// The cobalt sheet that the opening intro and "Back to top" both use: a dot
// floods the screen, then the sheet lifts away with a curved trailing edge.

// The trailing edge, in a 100 x 100 box stretched to the sheet's width.
export const SHEET_EDGE = 'M0 0 L100 0 L100 22 C 72 100 28 100 0 22 Z';

// How far a round dot at `box` must scale up to cover the whole window.
export const floodScale = (box) => {
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
  return (reach * 2) / box.width + 0.5;
};
