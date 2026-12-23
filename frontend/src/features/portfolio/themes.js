/**
 * The themes of the website builder. Each one is a layout of its own, not a
 * recoloured version of another. Ids must match THEMES in
 * backend/src/services/portfolioLook.service.js.
 */

export const THEMES = [
  { id: 'swiss',   name: 'Swiss',   desc: 'A huge name and strict typography. Architects, engineers, consultants.' },
  { id: 'split',   name: 'Letter',  desc: 'A coloured panel beside a page that reads like a letter. Teachers, managers, health and social work.' },
  { id: 'poster',  name: 'Poster',  desc: 'Giant letters in blocks of colour. Marketing, events, sales.' },
  { id: 'gazette', name: 'Gazette', desc: 'The front page of a newspaper about you. Writers, researchers, law.' },
  { id: 'studio',  name: 'Studio',  desc: 'A dark gallery with an artwork for every project. Designers, artists, film.' },
  { id: 'manual',  name: 'Manual',  desc: 'A Unix manual page, for people who live in the terminal. Developers and data.' },
];

export const SITE_COLORS = ['#d8391f', '#1f4fd8', '#0b6e4f', '#e2a300', '#c42d63', '#0f7a87', '#ef7a1a', '#5b3a8c'];

// Portfolios saved before the themes became separate layouts
const OLD_THEMES = { minimal: 'swiss', developer: 'manual', creative: 'poster' };

export const resolveTheme = (id) => {
  const current = OLD_THEMES[id] ?? id;
  return THEMES.some((t) => t.id === current) ? current : 'swiss';
};
