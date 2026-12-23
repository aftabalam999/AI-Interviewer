/**
 * The themes of the website builder. Each one is a layout of its own, not a
 * recoloured version of another. Ids must match THEMES in
 * backend/src/services/portfolioLook.service.js.
 */

export const THEMES = [
  { id: 'velvet', name: 'Velvet', desc: 'Dark and luxurious: flowing silk, elegant letters and a gallery that glides sideways.' },
  { id: 'prism',  name: 'Prism',  desc: 'Bright and polished: liquid colour, tiles that tilt and projects that stack like cards.' },
  { id: 'nova',   name: 'Nova',   desc: 'Futuristic: a living landscape of light, glowing cards and running logos.' },
  { id: 'pulse',  name: 'Pulse',  desc: 'Bold and energetic: giant moving type and strong colour.' },
];

export const SITE_COLORS = ['#c8a15a', '#2f5bff', '#12a07a', '#e5484d', '#7c5cff', '#f0743e', '#12a5bd', '#e0528d'];

// Portfolios saved with a theme that no longer exists
const OLD_THEMES = {
  minimal: 'prism', developer: 'nova', creative: 'pulse',
  swiss: 'prism', split: 'velvet', poster: 'pulse', gazette: 'velvet', studio: 'velvet', manual: 'nova',
};

export const resolveTheme = (id) => {
  const current = OLD_THEMES[id] ?? id;
  return THEMES.some((t) => t.id === current) ? current : 'velvet';
};
