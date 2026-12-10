/**
 * A small generated pixel landscape: dithered sky, a low sun, cloud bands and
 * layered hills. It is drawn once at low resolution and scaled up with
 * `image-rendering: pixelated`, so it costs nothing while scrolling.
 *
 *   day    the view through the window behind the monitor in the hero
 *   night  the strip of hills along the bottom of the footer
 */

const hex = (value) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
];

const THEMES = {
  day: {
    sky: ['#2542BC', '#2F4FD2', '#4567E0', '#6D89EE', '#9DB1F6', '#CDD7FA', '#EEEBE2', '#F8F1DC'],
    sun: '#FFF9E6',
    cloud: 2,
    hills: ['#A9B9F0', '#7C93E2', '#4E69CF', '#2E46A8', '#1A2A74', '#0F1A4A'],
  },
  night: {
    sky: ['#0D0F13', '#0D0F13', '#0E1220', '#101833', '#14204A', '#192A66', '#203688', '#2A45B0'],
    sun: '#C9D4FF',
    cloud: 1,
    hills: ['#243A9C', '#1C2D7C', '#15225E', '#101942', '#0B112B', '#080A14'],
  },
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/**
 * `layer` splits the picture so something can sit between sky and hills:
 *   'all'    sky, sun and hills in one canvas
 *   'sky'    sky only, no sun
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

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(width, height);
  const px = image.data;
  const put = (x, y, c) => {
    const i = (y * width + x) * 4;
    px[i] = c[0];
    px[i + 1] = c[1];
    px[i + 2] = c[2];
    px[i + 3] = 255;
  };

  const hz = Math.round(height * horizon);
  const sunX = Math.round(width * 0.71);
  const sunY = hz - Math.round(height * 0.3);
  const sunR = Math.max(4, Math.round(Math.min(width, height) * 0.055));
  const ph = (n) => seed * 1.7 + n * 2.3;

  // Sky: dithered bands, a glow around the sun and thin streaks of cloud.
  for (let y = 0; y < height && layer !== 'hills'; y += 1) {
    const f = Math.min(1, y / hz) ** 0.85 * (sky.length - 1);
    for (let x = 0; x < width; x += 1) {
      const b = bayer(x, y);
      // Dither only in a narrow zone where two bands meet.
      let step = Math.min(sky.length - 1, Math.floor(f + 0.5 + (b - 0.5) * 0.42));

      const dx = x - sunX;
      const dy = (y - sunY) * 1.15;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const lit = layer === 'all' && dist < sunR * 4;
      if (lit && b < 1 - dist / (sunR * 4)) step = Math.min(sky.length - 1, step + 1);

      const band = Math.sin(y * 0.55 + ph(1)) + Math.sin(y * 0.21 + ph(2)) * 0.7;
      const drift = Math.sin(x * 0.03 + ph(3) + 1.8 * Math.sin(y * 0.16 + ph(4))) + Math.sin(x * 0.075 + y * 0.4 + ph(5)) * 0.55;
      const inBand = y > hz * 0.14 && y < hz * 0.86;
      if (inBand && band > 0.55 && drift > 0.72 - b * 0.5) step = Math.min(sky.length - 1, step + t.cloud);

      put(x, y, layer === 'all' && dist < sunR ? sun : sky[step]);
    }
  }

  // Hills, far to near. Each layer fades to the one behind it near its base.
  const layers = hills.length;
  for (let l = 0; l < layers && layer !== 'sky'; l += 1) {
    const depth = l / (layers - 1);
    const base = hz - height * (0.1 - depth * 0.1) + depth * height * 0.07;
    const amp = height * (0.11 - depth * 0.045);
    const freq = 0.011 + depth * 0.012;
    const near = l >= layers - 2;
    const haze = l > 0 ? hills[l - 1] : sky[sky.length - 2];

    for (let x = 0; x < width; x += 1) {
      const ridge =
        (1 - Math.abs(Math.sin(x * freq + ph(6 + l)))) * 0.62 +
        Math.sin(x * freq * 2.7 + ph(12 + l)) * 0.24 +
        Math.sin(x * freq * 6.1 + ph(18 + l)) * 0.1;
      let top = Math.round(base - ridge * amp);
      // The nearest layers get a jagged tree line.
      if (near) top -= Math.abs(((x + l * 3) % 6) - 3) + (Math.sin(x * 1.9 + ph(l)) > 0.4 ? 1 : 0);

      const body = Math.max(6, height * 0.07);
      for (let y = Math.max(0, top); y < height; y += 1) {
        const fade = (y - top) / body;
        put(x, y, fade > 0.45 && fade < 1.2 && bayer(x, y) < (fade - 0.45) * 0.55 ? haze : hills[l]);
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
