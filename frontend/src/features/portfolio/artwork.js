/**
 * artwork.js — draws an abstract picture from a name. The same name always gives
 * the same picture and different names give different ones, so every website has
 * its own artwork.
 */

/** A repeatable random generator (mulberry32) that starts from a text. */
const randomFrom = (text) => {
  let seed = 7;
  for (const char of text) seed = (Math.imul(seed, 31) + char.codePointAt(0)) | 0;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Shapes on a tile of 40 by 40
const SHAPES = [
  '<path d="M0 0h40a40 40 0 0 1-40 40z"/>',
  '<path d="M0 0a40 40 0 0 0 40 40V0z"/>',
  '<path d="M0 40a20 20 0 0 1 40 0z"/>',
  '<circle cx="20" cy="20" r="20"/>',
  '<circle cx="20" cy="20" r="9"/>',
  '<path d="M0 0 40 40H0z"/>',
  '<path d="M0 0h40v20H0z"/>',
  '<path d="M0 4h40v5H0zM0 18h40v5H0zM0 32h40v5H0z"/>',
];

export const artwork = (text, colors, columns, rows, className) => {
  const random = randomFrom(text);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const tiles = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const back = pick(colors);
      const front = pick(colors.filter((c) => c !== back));
      const turn = Math.floor(random() * 4) * 90;
      tiles.push(`  <g transform="translate(${x * 40} ${y * 40})"><path fill="${back}" d="M0 0h41v41H0z"/><g fill="${front}" transform="rotate(${turn} 20 20) translate(-.3 -.3) scale(1.015)">${pick(SHAPES)}</g></g>`);
    }
  }
  return `<svg class="${className}" viewBox="0 0 ${columns * 40} ${rows * 40}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">\n${tiles.join('\n')}\n</svg>`;
};
