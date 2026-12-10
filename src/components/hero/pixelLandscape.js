/**
 * A small generated pixel landscape: a sky in soft bands, a low sun, a few
 * puffy clouds and layered hills with a forest in front. It is drawn once at
 * low resolution and scaled up with `image-rendering: pixelated`, so it costs
 * nothing while scrolling.
 *
 *   day    the view through the window behind the monitor in the hero
 *   night  the strip of hills along the bottom of the footer
 *   dusk   the same footer sky a little earlier; it fades to night on scroll
 *
 * Shapes are drawn with clean edges in flat colours, the way pixel art is
 * made by hand, with no dithering in the landscape.
 */

const hex = (value) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
];

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

const THEMES = {
  day: {
    sky: ['#2542BC', '#2F4FD2', '#4567E0', '#6D89EE', '#9DB1F6', '#CDD7FA', '#EEEBE2', '#F8F1DC'],
    sun: '#FFF9E6',
    // Lit top, body, shaded underside.
    cloud: ['#FFFDF6', '#F1EEE6', '#C9D2F2'],
    clouds: 5,
    stars: 0,
    hills: ['#A9B9F0', '#7C93E2', '#4E69CF', '#2E46A8', '#1A2A74', '#0F1A4A'],
  },
  // The footer sky as it arrives: the last light of the day, fading to night.
  // Same seed and same star count as night, so the clouds sit in the same
  // places and the two cross-fade cleanly. Its stars are barely out yet.
  dusk: {
    sky: ['#141B3D', '#1A2558', '#22327A', '#2E46A8', '#4E69CF', '#8C8FD6', '#D9B8B4', '#EFCFB2'],
    sun: '#FFE9D2',
    cloud: ['#E7B9A6', '#9A86B8', '#3B4A97'],
    clouds: 2,
    stars: 0.0035,
    starColors: ['#3A4C9C', '#26357E'],
    hills: ['#243A9C', '#1C2D7C', '#15225E', '#101942', '#0B112B', '#080A14'],
  },
  night: {
    sky: ['#0D0F13', '#0D0F13', '#0E1220', '#101833', '#14204A', '#192A66', '#203688', '#2A45B0'],
    sun: '#C9D4FF',
    cloud: ['#2A3C8E', '#22327A', '#1A2762'],
    clouds: 2,
    stars: 0.0035,
    hills: ['#243A9C', '#1C2D7C', '#15225E', '#101942', '#0B112B', '#080A14'],
  },
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// Small seeded random numbers, so the same seed always draws the same view.
const random = (seed) => {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * `layer` splits the picture so something can sit between sky and hills:
 *   'all'    sky, sun, clouds and hills in one canvas
 *   'sky'    sky, clouds and stars, no sun
 *   'hills'  hills only, transparent above them
 */
export const drawLandscape = (
  canvas,
  { width = 420, height = 190, horizon = 0.7, theme = 'day', seed = 3, layer = 'all' } = {}
) => {
  const t = THEMES[theme];
  const sky = t.sky.map(hex);
  const hills = t.hills.map(hex);
  const sun = hex(t.sun);
  const cloud = t.cloud.map(hex);
  const rand = random(seed);

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(width, height);
  const px = image.data;
  const put = (x, y, c) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 4;
    px[i] = c[0];
    px[i + 1] = c[1];
    px[i + 2] = c[2];
    px[i + 3] = 255;
  };

  const hz = Math.round(height * horizon);
  const unit = Math.min(width, height);
  const sunX = Math.round(width * 0.71);
  const sunY = hz - Math.round(height * 0.3);
  const sunR = Math.max(4, Math.round(unit * 0.055));
  const ph = (n) => seed * 1.7 + n * 2.3;
  const top = sky.length - 1;

  if (layer !== 'hills') {
    // Sky: one colour per pixel row, blended down the palette, so it reads as
    // a clean gradient with no checkerboard. Two flat rings of light sit
    // around the sun.
    for (let y = 0; y < height; y += 1) {
      const f = Math.min(1, y / hz) ** 0.85 * top;
      const band = Math.min(top - 1, Math.floor(f));
      const row = mix(sky[band], sky[band + 1], f - band);
      for (let x = 0; x < width; x += 1) {
        let c = row;
        if (layer === 'all') {
          const d = Math.hypot(x - sunX, y - sunY);
          if (d < sunR * 1.6) c = mix(row, sun, 0.55);
          else if (d < sunR * 2.4) c = mix(row, sun, 0.28);
        }
        put(x, y, c);
      }
    }

    // Stars at night: single pixels, a few of them brighter.
    if (t.stars) {
      const [bright, dim] = (t.starColors ?? ['#E4E9FF', '#7D8FD8']).map(hex);
      const count = Math.round(width * hz * t.stars);
      for (let i = 0; i < count; i += 1) {
        const x = Math.floor(rand() * width);
        const y = Math.floor(rand() * hz * 0.62);
        put(x, y, rand() < 0.25 ? bright : dim);
      }
    }

    if (layer === 'all') {
      for (let y = sunY - sunR; y <= sunY + sunR; y += 1) {
        for (let x = sunX - sunR; x <= sunX + sunR; x += 1) {
          if (Math.hypot(x - sunX, y - sunY) <= sunR + 0.25) put(x, y, sun);
        }
      }
    }

    // Clouds: a row of round puffs on a flat base, lit on top and shaded
    // underneath. Spread across the width so no two pile up.
    const slots = t.clouds;
    for (let c = 0; c < slots; c += 1) {
      const w = Math.round(width * (0.1 + rand() * 0.09));
      const cx = Math.round(((c + 0.2 + rand() * 0.6) / slots) * width);
      // Low enough that no cloud is cut off by the top of the picture.
      const base = Math.round(hz * (0.34 + rand() * 0.3));
      // Keep clear of the sun.
      if (layer === 'all' && Math.abs(cx - sunX) < w * 0.7 + sunR * 2 && Math.abs(base - sunY) < sunR * 3) continue;

      const puffs = 3 + Math.floor(rand() * 3);
      const circles = [];
      for (let p = 0; p < puffs; p += 1) {
        const along = (p + 0.5) / puffs;
        const r = w * (0.16 + Math.sin(along * Math.PI) * 0.16) * (0.8 + rand() * 0.35);
        circles.push([cx - w / 2 + along * w, base - r * 0.35, r]);
      }
      const reach = Math.max(...circles.map(([, , r]) => r));
      for (let y = Math.floor(base - reach * 1.6); y <= base; y += 1) {
        for (let x = Math.floor(cx - w / 2 - reach); x <= cx + w / 2 + reach; x += 1) {
          let inside = false;
          let lit = false;
          for (const [px0, py0, r] of circles) {
            const d = Math.hypot(x - px0, (y - py0) * 1.25);
            if (d <= r) {
              inside = true;
              // Lit where the point sits in the upper part of its puff.
              if (y < py0 - r * 0.3 && d > r * 0.45) lit = true;
            }
          }
          if (!inside) continue;
          put(x, y, base - y < 2 ? cloud[2] : lit ? cloud[0] : cloud[1]);
        }
      }
    }
  }

  // Hills, far to near: flat colour with a lighter rim along each ridge. The
  // nearest layer is a forest: a row of evenly spaced pines of similar height.
  const layers = hills.length;
  for (let l = 0; l < layers && layer !== 'sky'; l += 1) {
    const depth = l / (layers - 1);
    const base = hz - height * (0.1 - depth * 0.1) + depth * height * 0.07;
    const amp = height * (0.11 - depth * 0.045);
    const freq = 0.011 + depth * 0.012;
    const forest = l === layers - 1;
    const rim = mix(hills[l], l > 0 ? hills[l - 1] : sky[top - 1], 0.45);

    // Two smooth waves only, so ridges and the forest floor stay calm.
    const ridgeAt = (x) =>
      base -
      ((1 - Math.abs(Math.sin(x * freq + ph(6 + l)))) * 0.66 + Math.sin(x * freq * 2.7 + ph(12 + l)) * 0.26) * amp;

    // Pines: a triangle in two tiers, the lower tier a step wider, standing
    // on the ridge. Neighbours overlap a little so the row reads as a forest.
    const tops = new Float32Array(width).fill(Infinity);
    if (forest) {
      const treeRand = random(seed * 31 + l);
      const tall = Math.max(6, unit * 0.075);
      let x = -2;
      while (x < width + 6) {
        const h = Math.round(tall * (0.82 + treeRand() * 0.34));
        const half = Math.max(2, Math.round(h * 0.3));
        const foot = Math.round(ridgeAt(x)) + 2;
        const tier = Math.round(h * 0.45);
        for (let dx = -half; dx <= half; dx += 1) {
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          // Height of the tree's edge at this column.
          let rise = Math.round(h * (1 - Math.abs(dx) / (half + 1)));
          // The upper tier is narrower: cut its sides in by a step.
          if (rise > tier && Math.abs(dx) > half * 0.55) rise = tier;
          tops[xx] = Math.min(tops[xx], foot - rise);
        }
        x += Math.round(half * 1.45) + Math.floor(treeRand() * 2);
      }
    }

    for (let x = 0; x < width; x += 1) {
      const y0 = Math.round(Math.min(ridgeAt(x), tops[x]));
      for (let y = Math.max(0, y0); y < height; y += 1) {
        put(x, y, !forest && y === y0 ? rim : hills[l]);
      }
    }
  }

  ctx.putImageData(image, 0, 0);
};

// Top of the letters to the horizon: near-white down to deep cobalt.
const MARK = ['#EEF1FF', '#C9D4FF', '#9DB1F6', '#6D89EE', '#4567E0', '#2F4FD2', '#2542BC'].map(hex);
const HALO = hex('#3A5BDD');
const MOON = hex('#F3F5FF');

/**
 * The wordmark as pixel art, made to stand behind the hills like a rising
 * moon: the letters shade from pale at the top to cobalt at the horizon, and
 * the brand dot is the moon itself, with a dithered glow around it.
 * `baseline` is where the letters stand, as a fraction of the canvas height.
 */
export const drawPixelWordmark = (
  canvas,
  { width = 720, height = 260, baseline = 0.74, text = 'grovix', family = "'Outfit Variable', 'Outfit', sans-serif", fit = 0.8 } = {}
) => {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  // Size the word to the canvas, leaving room for the dot.
  ctx.font = `800 100px ${family}`;
  const unit = ctx.measureText(text).width / 100;
  const size = Math.floor((width * fit) / (unit + 0.26));
  ctx.font = `800 ${size}px ${family}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${-0.035 * size}px`;
  const wordWidth = ctx.measureText(text).width;
  const dotR = Math.round(size * 0.1);
  const left = Math.round((width - (wordWidth + dotR * 2.6)) / 2);
  const base = Math.round(height * baseline);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, left, base);
  const mask = ctx.getImageData(0, 0, width, height).data;

  const image = ctx.createImageData(width, height);
  const px = image.data;
  const put = (x, y, c) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 4;
    px[i] = c[0];
    px[i + 1] = c[1];
    px[i + 2] = c[2];
    px[i + 3] = 255;
  };

  const top = base - size * 0.76;
  const dotX = Math.round(left + wordWidth + dotR * 1.5);
  const dotY = base - dotR;

  // Glow first, so the letters and the moon sit on top of it.
  const reach = dotR * 4.2;
  for (let y = Math.floor(dotY - reach); y <= dotY + reach; y += 1) {
    for (let x = Math.floor(dotX - reach); x <= dotX + reach; x += 1) {
      const d = Math.hypot(x - dotX, y - dotY);
      if (d < reach && bayer(x, y) < (1 - d / reach) ** 1.6 * 0.9) put(x, y, HALO);
    }
  }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (mask[(y * width + x) * 4 + 3] < 128) continue;
      const t = Math.max(0, Math.min(1, (y - top) / (base - top)));
      const step = Math.min(MARK.length - 1, Math.floor(t * (MARK.length - 1) + bayer(x, y)));
      put(x, y, MARK[step]);
    }
  }

  for (let y = dotY - dotR; y <= dotY + dotR; y += 1) {
    for (let x = dotX - dotR; x <= dotX + dotR; x += 1) {
      if (Math.hypot(x - dotX, y - dotY) <= dotR + 0.2) put(x, y, MOON);
    }
  }

  ctx.putImageData(image, 0, 0);
};

const STAR = '228 233 255';

/**
 * The live part of the night sky, on its own transparent canvas at the same
 * pixel size as the landscape: a handful of stars that twinkle, and now and
 * then a shooting star that crosses behind the wordmark. Runs at a stepped
 * 15 frames a second, the way pixel art moves, and only between start() and
 * stop(), so the caller can pause it while the footer is off screen.
 */
export const runNightSky = (canvas, { width, height, horizon = 0.7, seed = 9 }) => {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = random(seed * 7 + 1);
  const hz = Math.round(height * horizon);

  const stars = Array.from({ length: Math.round(width / 24) }, () => ({
    x: Math.floor(rand() * width),
    y: Math.floor(rand() * hz * 0.55),
    phase: rand() * Math.PI * 2,
    speed: 0.7 + rand() * 1.6,
    big: rand() < 0.3,
  }));

  const dot = (x, y, alpha) => {
    ctx.fillStyle = `rgb(${STAR} / ${Math.max(0, Math.min(1, alpha)).toFixed(2)})`;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };

  let meteor = null;
  let wait = 2 + rand() * 3;
  let last = 0;
  let raf = 0;

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (last && now - last < 66) return;
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, width, height);

    stars.forEach((s) => {
      const a = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      dot(s.x, s.y, a);
      // The brightest ones flare into a small cross at their peak.
      if (s.big && a > 0.75) {
        const arm = (a - 0.75) * 2.4;
        dot(s.x - 1, s.y, arm);
        dot(s.x + 1, s.y, arm);
        dot(s.x, s.y - 1, arm);
        dot(s.x, s.y + 1, arm);
      }
    });

    wait -= dt;
    if (!meteor && wait <= 0) {
      meteor = { x: width * (0.45 + rand() * 0.5), y: Math.floor(rand() * hz * 0.2), age: 0 };
    }
    if (meteor) {
      meteor.age += dt;
      const p = meteor.age / 0.8;
      if (p >= 1) {
        meteor = null;
        wait = 6 + rand() * 8;
      } else {
        // Down and to the left, a short tail behind the head, fading out at the end.
        const travel = width * 0.28 * p;
        const hx = meteor.x - travel;
        const hy = meteor.y + travel * 0.42;
        const fade = p < 0.7 ? 1 : (1 - p) / 0.3;
        const tail = Math.max(6, Math.round(width / 40));
        for (let i = 0; i < tail; i += 1) dot(hx + i, hy - i * 0.42, (1 - i / tail) * fade);
      }
    }
  };

  return {
    start() {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, width, height);
    },
  };
};
