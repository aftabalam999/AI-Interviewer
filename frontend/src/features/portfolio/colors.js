/** colors.js — derives a full palette from the one colour the owner picks. */

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/** Mixes a colour with white, or with another colour (amount 0 to 1). */
export const mix = (hex, amount, other = '#ffffff') => {
  const target = toRgb(other);
  return toHex(toRgb(hex).map((v, i) => v + (target[i] - v) * amount));
};

/** A second colour for gradients. */
const partner = (hex) => {
  const [r, g, b] = toRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  if (!d) return hex;
  const s = d / (1 - Math.abs(2 * l - 1));
  const sector = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const hue = (sector * 60 + 360) % 360;
  // Yellow turns towards coral and blue towards a sunset orange; the rest move on by a step
  let turn = 45;
  if (hue > 10 && hue < 75) turn = -35;
  if (hue > 200 && hue < 275) turn = 145;
  const h = (hue + turn + 360) % 360;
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

const contrast = (a, b) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

/** Moves a colour towards another until it can be read on the background. */
const readable = (hex, background, towards) => {
  let color = hex;
  for (let i = 0; i < 40 && contrast(color, background) < 4.6; i += 1) color = mix(color, 0.06, towards);
  return color;
};

export const palette = (color) => {
  const accent = /^#[0-9a-f]{6}$/i.test(color) ? color : '#c8a15a';
  const second = partner(accent);
  const night = mix(accent, 0.94, '#08080a');
  return {
    accent,
    second,
    night,
    deep: mix(accent, 0.8, '#08080a'),
    pale: mix(accent, 0.9),
    light: mix(accent, 0.55),
    ink: readable(accent, '#f4f4f4', '#000000'), // the accent as text on light pages
    bright: readable(accent, night, '#ffffff'), // the accent as text on dark pages
    onAccent: contrast(accent, '#ffffff') >= 3 ? '#ffffff' : '#101010',
  };
};
