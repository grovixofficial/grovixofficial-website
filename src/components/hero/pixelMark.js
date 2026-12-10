/**
 * The Grovix mark, built out of pixels.
 *
 * The 3D "G" sprite is sampled onto a coarse grid and every cell becomes a
 * small square. Three plain numbers drive the picture, so GSAP can tween or
 * scrub them:
 *   state.build    0 = pixels scattered sideways, 1 = mark assembled
 *   state.lift     0 = resting low under the headline, 1 = centred with a reflection
 *   state.scatter  0 = intact, 1 = blown apart and gone
 * The pointer pushes nearby pixels out of the way.
 */

// Slate ramp for the solid base, cobalt ramp for the glass arc.
const BASE = ['#1E2434', '#283046', '#36415C', '#4D5A7A', '#7C89AB'];
const GLASS = ['#1D3391', '#2643B4', '#2F4FD2', '#4F6FE8', '#8AA0FF', '#DDE4FF'];
const PALETTE = [...BASE, ...GLASS];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const clamp01 = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);
const easeInOut = (t) => t * t * (3 - 2 * t);

const mulberry = (seed) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const createPixelMark = (canvas) => {
  const ctx = canvas.getContext('2d');
  const state = { build: 0, lift: 0, scatter: 0 };
  const pointer = { x: 0, y: 0, on: false };

  let sprite = null;
  let particles = [];
  let w = 0;
  let h = 0;
  let dpr = 1;
  let cell = 6;
  let rows = 0;
  let topLimit = 0;
  let time = 0;

  const rebuild = () => {
    particles = [];
    if (!sprite || !w || !h) return;

    // The mark sits in the space under the hero copy.
    const available = Math.max(170, h * 0.96 - topLimit);
    const ratio = sprite.height / sprite.width;
    const markHeight = Math.min(available, h * 0.52, w * 0.8 * ratio);
    cell = Math.max(4, Math.round(markHeight / 60));
    rows = Math.max(8, Math.round(markHeight / cell));
    const cols = Math.max(8, Math.round(rows / ratio));

    const off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.drawImage(sprite, 0, 0, cols, rows);
    const data = o.getImageData(0, 0, cols, rows).data;
    const solid = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && data[(y * cols + x) * 4 + 3] > 120;
    const rand = mulberry(11);

    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        if (!solid(x, y)) continue;
        const i = (y * cols + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const glass = g > r * 1.2 && g > b * 1.02;
        const ramp = glass ? GLASS : BASE;
        const start = glass ? BASE.length : 0;
        const v = glass ? clamp01((lum - 0.3) / 0.58) : clamp01((lum - 0.05) / 0.3);
        const dither = (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.9;
        const step = Math.max(0, Math.min(ramp.length - 1, Math.floor(v * (ramp.length - 1) + dither + 0.5)));
        const dir = rand() < 0.5 ? -1 : 1;

        const base = {
          x: x - cols / 2 + 0.5,
          y: y - rows / 2 + 0.5,
          c: start + step,
          hi: start + Math.min(ramp.length - 1, step + 1),
          s: 0.7 + 0.3 * v,
          a: 1,
          // Builds from the ground up, breaks apart from the top down.
          d: (1 - y / rows) * 0.5 + rand() * 0.3,
          sd: (y / rows) * 0.6 + rand() * 0.4,
          dir,
          far: 10 + rand() * 46,
          jy: (rand() - 0.5) * 5,
          u: (x / cols + y / rows) / 2,
          stray: false,
          phase: 0,
          ox: 0,
          oy: 0,
        };
        particles.push(base);

        // Loose pixels trailing off the silhouette.
        const edge = !solid(x - 1, y) || !solid(x + 1, y);
        if (edge && rand() < 0.3) {
          const out = x < cols / 2 ? -1 : 1;
          const count = 1 + Math.floor(rand() * 3);
          for (let n = 0; n < count; n += 1) {
            const reach = 1 + rand() * rand() * 15;
            particles.push({
              ...base,
              x: base.x + out * reach,
              y: base.y + Math.round((rand() - 0.5) * 2),
              s: 0.4 + rand() * 0.3,
              a: 0.2 + rand() * 0.5,
              d: Math.min(0.8, base.d + 0.1),
              stray: true,
              phase: rand() * 6.28,
            });
          }
        }
      }
    }

    particles.sort((p, q) => p.c - q.c);
  };

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    rebuild();
  };

  const load = (url) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        sprite = img;
        rebuild();
        resolve();
      };
      img.onerror = () => resolve();
      img.src = url;
    });

  const render = (dt = 0) => {
    time += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const { build, lift, scatter } = state;
    if (!particles.length || build <= 0 || scatter >= 1) return;

    const markHeight = rows * cell;
    const restY = Math.max(topLimit + markHeight / 2, h * 0.96 - markHeight / 2);
    const cx = Math.round(w / 2);
    const cy = Math.round(restY + (h * 0.45 - restY) * easeInOut(clamp01(lift)));
    const floor = cy + markHeight / 2 + cell;
    const sweep = ((time * 0.17) % 1.6) - 0.3;
    const radius = 96;

    let fill = '';
    let alphaNow = -1;
    const paint = (colour, alpha, x, y, size) => {
      if (alpha <= 0.012) return;
      if (colour !== fill) {
        ctx.fillStyle = colour;
        fill = colour;
      }
      if (alpha !== alphaNow) {
        ctx.globalAlpha = alpha;
        alphaNow = alpha;
      }
      const px = Math.ceil(size);
      ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), px, px);
    };

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];

      let e = 1;
      if (build < 1) {
        const t = clamp01((build * 1.6 - p.d) / 0.6);
        if (t <= 0) continue;
        e = 1 - (1 - t) ** 3;
      }

      let px = p.x * cell;
      let py = p.y * cell;
      let alpha = p.a * e;

      if (e < 1) {
        px += (1 - e) * p.dir * p.far * cell;
        py += (1 - e) * p.jy * cell;
      }
      if (p.stray) px += Math.sin(time * 0.6 + p.phase) * cell * 0.8;

      if (scatter > 0) {
        const s = clamp01(scatter * 1.6 - p.sd * 0.6);
        if (s > 0) {
          px += p.dir * s * s * p.far * cell * 2.4;
          py += p.jy * s * s * cell * 3;
          alpha *= 1 - s;
        }
      }

      const sx = cx + px;
      const sy = cy + py;

      let pushX = 0;
      let pushY = 0;
      if (pointer.on) {
        const dx = sx - pointer.x;
        const dy = sy - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < radius * radius) {
          const d = Math.sqrt(d2) || 1;
          const f = 1 - d / radius;
          pushX = (dx / d) * f * f * 28;
          pushY = (dy / d) * f * f * 28;
        }
      }
      p.ox += (pushX - p.ox) * 0.14;
      p.oy += (pushY - p.oy) * 0.14;

      const lit = !p.stray && Math.abs(p.u - sweep) < 0.03;
      const size = cell * p.s;
      paint(PALETTE[lit ? p.hi : p.c], alpha, sx + p.ox, sy + p.oy, size);

      // Reflection on the floor, once the mark has lifted.
      if (lift > 0.02 && !p.stray) {
        const depth = (rows / 2 - p.y) / rows;
        if (depth < 0.5) {
          const fade = 1 - depth / 0.5;
          const wobble = Math.sin(time * 1.4 + p.y * 0.8) * cell * 0.45;
          paint(PALETTE[p.c], alpha * lift * 0.3 * fade * fade, sx + wobble, floor + (floor - sy), size);
        }
      }
    }

    ctx.globalAlpha = 1;
  };

  return {
    state,
    load,
    resize,
    render,
    /** Top edge (px) the mark must stay below, usually the bottom of the hero copy. */
    setTopLimit: (px) => {
      if (Math.abs(px - topLimit) < 2) return;
      topLimit = px;
      rebuild();
    },
    setPointer: (x, y) => {
      pointer.x = x;
      pointer.y = y;
      pointer.on = true;
    },
    clearPointer: () => {
      pointer.on = false;
    },
  };
};
