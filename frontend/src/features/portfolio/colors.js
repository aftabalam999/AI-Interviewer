/** colors.js — derives a full palette from the one colour the owner picks. */

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/** Mixes a colour with white, or with another colour (amount 0 to 1). */
const mix = (hex, amount, other = '#ffffff') => {
  const target = toRgb(other);
  return toHex(toRgb(hex).map((v, i) => v + (target[i] - v) * amount));
};

/** A second colour for gradients: a neighbour on the colour wheel. */
const neighbour = (hex) => {
  const [r, g, b] = toRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  if (!d) return hex;
  const s = d / (1 - Math.abs(2 * l - 1));
  const sector = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const hue = (sector * 60 + 360) % 360;
  // Orange and yellow go towards pink, because the other way leads to murky green
  const h = (hue + (hue > 15 && hue < 75 ? -45 : 50) + 360) % 360;
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return toHex([channel(0), channel(8), channel(4)]);
};

const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrastWithWhite = (hex) => 1.05 / (luminance(hex) + 0.05);

export const palette = (color) => {
  const accent = /^#[0-9a-f]{6}$/i.test(color) ? color : '#1f4fd8';
  const whiteText = contrastWithWhite(accent) >= 3;

  const second = neighbour(accent);

  // On white paper the accent has to be dark enough to read
  let ink = accent;
  for (let i = 0; i < 30 && contrastWithWhite(ink) < 4.6; i += 1) ink = mix(ink, 0.06, '#000000');

  return {
    accent,
    ink,
    second,
    onSecond: contrastWithWhite(second) >= 3 ? '#ffffff' : '#141414',
    onAccent: whiteText ? '#ffffff' : '#141414',
    deep: mix(accent, 0.84, '#0c0b0d'),
    pale: mix(accent, 0.82),
    light: mix(accent, 0.55),
  };
};
