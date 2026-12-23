/**
 * The templates of the website builder. Each one is a layout of its own, not a
 * recoloured version of another. Ids and colours must match THEMES in
 * backend/src/services/portfolioLook.service.js, and every template needs a
 * picture in public/templates (npm run template-pictures).
 */

export const THEMES = [
  { id: 'velvet',    name: 'Velvet',    color: '#c8a15a', desc: 'Dark luxury with flowing silk' },
  { id: 'prism',     name: 'Prism',     color: '#2f5bff', desc: 'Bright glass and liquid colour' },
  { id: 'desktop',   name: 'Desktop',   color: '#2f5bff', desc: 'A computer screen with windows' },
  { id: 'atelier',   name: 'Atelier',   color: '#2f6b4f', desc: 'Quiet and elegant, like a fashion house' },
  { id: 'nova',      name: 'Nova',      color: '#12a07a', desc: 'A futuristic landscape of light' },
  { id: 'pop',       name: 'Pop',       color: '#ffc21a', desc: 'Playful, with outlines and stickers' },
  { id: 'spotlight', name: 'Spotlight', color: '#e5484d', desc: 'A dark cinema with film credits' },
  { id: 'aura',      name: 'Aura',      color: '#12a5bd', desc: 'A profile card beside glass panels' },
  { id: 'journey',   name: 'Journey',   color: '#f0743e', desc: 'Your career as a road on a map' },
  { id: 'pulse',     name: 'Pulse',     color: '#e5484d', desc: 'Giant moving type, strong colour' },
  { id: 'orbit',     name: 'Orbit',     color: '#7c5cff', desc: 'Skills circle you, projects are planets' },
  { id: 'retro',     name: 'Retro',     color: '#e0528d', desc: 'A neon sunset from the eighties' },
];

export const SITE_COLORS = ['#c8a15a', '#2f5bff', '#12a07a', '#e5484d', '#7c5cff', '#f0743e', '#12a5bd', '#e0528d', '#2f6b4f', '#ffc21a'];

// Portfolios saved with a theme that no longer exists
const OLD_THEMES = {
  minimal: 'prism', developer: 'nova', creative: 'pulse',
  swiss: 'prism', split: 'velvet', poster: 'pulse', gazette: 'velvet', studio: 'velvet', manual: 'nova',
};

export const resolveTheme = (id) => {
  const current = OLD_THEMES[id] ?? id;
  return THEMES.some((t) => t.id === current) ? current : 'velvet';
};
