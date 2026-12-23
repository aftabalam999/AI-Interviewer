/**
 * artwork.js — drawings for the covers of projects, one kind for every theme.
 * The same text always gives the same drawing, and another text a different one.
 */

import { mix } from './colors.js';

const randomFrom = (text) => {
  let state = [...text].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619), 2166136261);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const svg = (attributes, shapes) =>
  `<svg class="art" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" ${attributes} aria-hidden="true">${shapes.join('')}</svg>`;

const LINES = 44;

/** A ribbon of fine lines. */
export const ribbon = (text, from, to) => {
  const random = randomFrom(text);
  // Two curves; the lines between them turn from one into the other
  const curve = (spread) => Array.from({ length: 5 }, (_, i) => [i * 220 - 40, 250 + (random() - 0.5) * spread]);
  const first = curve(620);
  const last = curve(620);
  const lines = Array.from({ length: LINES }, (_, n) => {
    const part = n / (LINES - 1);
    const at = first.map(([x, y], i) => [x, Math.round(y + (last[i][1] - y) * part)]);
    const path = at.slice(1).map(([x, y], i) => `C${x - 110} ${at[i][1]} ${x - 110} ${y} ${x} ${y}`).join('');
    return `<path d="M${at[0].join(' ')}${path}" stroke="${mix(from, part, to)}"/>`;
  });
  return svg('fill="none" stroke-width="1.5"', lines);
};

/** Glossy balls of colour, large and small. */
export const spheres = (text, colors) => {
  const random = randomFrom(text);
  const balls = Array.from({ length: 7 }, (_, i) => {
    const size = Math.round(300 / (i + 1.1) + 34 + random() * 40);
    const [x, y] = [Math.round(random() * 100), Math.round(random() * 100)];
    const color = colors[i % colors.length];
    return `<i style="left:${x}%;top:${y}%;width:${size}px;background:radial-gradient(circle at 32% 26%,${mix(color, 0.85)},${color} 46%,${mix(color, 0.55, '#08080a')})"></i>`;
  });
  return `<div class="art" aria-hidden="true">${balls.join('')}</div>`;
};

/** Height lines of a landscape, like on a map. */
export const contours = (text, from, to) => {
  const random = randomFrom(text);
  const [x, y] = [240 + random() * 320, 170 + random() * 160];
  const waves = Array.from({ length: 4 }, (_, i) => [i + 2, random() * 6.28, (random() * 0.3 + 0.2) / (i + 1.8)]);
  const rings = Array.from({ length: 24 }, (_, n) => {
    const points = Array.from({ length: 72 }, (__, k) => {
      const angle = (k / 72) * Math.PI * 2;
      const bend = waves.reduce((sum, [times, start, amount]) => sum + Math.sin(angle * times + start + n * 0.09) * amount, 1);
      const radius = (14 + n * 23) * bend;
      return `${Math.round(x + Math.cos(angle) * radius)} ${Math.round(y + Math.sin(angle) * radius)}`;
    });
    return `<path d="M${points.join('L')}Z" stroke="${mix(from, n / 23, to)}"/>`;
  });
  return svg('fill="none" stroke-width="1.4" stroke-linejoin="round"', rings);
};

/** Printed dots that swell and shrink. */
export const halftone = (text, color) => {
  const random = randomFrom(text);
  const [a, b, c] = [random() * 6, random() * 6, random() * 0.9 + 0.5];
  const dots = [];
  for (let row = 0; row < 16; row += 1) {
    for (let column = 0; column < 25; column += 1) {
      const wave = Math.sin(column * 0.27 * c + a) + Math.cos(row * 0.36 + b + column * 0.12);
      const radius = Math.max(0, (wave + 1.1) * 6.4).toFixed(1);
      if (radius > 1) dots.push(`<circle cx="${column * 33 + (row % 2) * 16}" cy="${row * 33 + 4}" r="${radius}"/>`);
    }
  }
  return svg(`fill="${color}"`, dots);
};

/** Large see-through discs and half discs, like cut paper held to the light. */
export const discs = (text, colors) => {
  const random = randomFrom(text);
  const shapes = Array.from({ length: 6 }, (_, i) => {
    const radius = Math.round(90 + random() * 150);
    const [x, y] = [Math.round(80 + random() * 640), Math.round(40 + random() * 420)];
    const color = colors[i % colors.length];
    if (i % 3 !== 1) return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}"/>`;
    return `<path d="M${x - radius} ${y}a${radius} ${radius} 0 0 1 ${radius * 2} 0z" fill="${color}" transform="rotate(${Math.round(random() * 4) * 45} ${x} ${y})"/>`;
  });
  return svg('fill-opacity="0.62"', shapes);
};

const STAR = 'M0-50 13-16 49-15 20 8 31 43 0 22-31 43-20 8-49-15-13-16z';
const TOYS = [
  `<path d="${STAR}"/>`, '<circle r="42"/>', '<rect x="-38" y="-38" width="76" height="76"/>', '<path d="M0-46 46 38H-46z"/>',
  '<path d="M-60 0q15-34 30 0t30 0 30 0 30 0" fill="none"/>', '<path d="M-14-44h28v30h30v28H14v30h-28V14h-30v-28h30z"/>',
];

/** Playful shapes with thick outlines. */
export const confetti = (text, colors) => {
  const random = randomFrom(text);
  const shapes = Array.from({ length: 15 }, (_, i) => {
    const [column, row] = [i % 5, Math.floor(i / 5)];
    const at = [80 + column * 160 + (random() - 0.5) * 70, 85 + row * 165 + (random() - 0.5) * 60].map(Math.round);
    const [turn, size] = [Math.round(random() * 360), (0.75 + random() * 0.75).toFixed(2)];
    return `<g transform="translate(${at.join(' ')}) rotate(${turn}) scale(${size})" fill="${colors[Math.floor(random() * colors.length)]}">${TOYS[Math.floor(random() * TOYS.length)]}</g>`;
  });
  return svg('stroke="#111111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"', shapes);
};
