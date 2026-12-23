/**
 * services/portfolioLook.service.js — the first look of a new website.
 *
 * The owner chooses a template or gets one that suits the profession; the name
 * decides between several, so two people rarely start with the same website.
 * Ids and colours must match frontend/src/features/portfolio/themes.js.
 */

const crypto = require('crypto');

// Every template with the colour it was designed in
const THEMES = {
  velvet: '#c8a15a',
  prism: '#2f5bff',
  desktop: '#2f5bff',
  atelier: '#2f6b4f',
  nova: '#12a07a',
  pop: '#ffc21a',
  spotlight: '#e5484d',
  aura: '#12a5bd',
  journey: '#f0743e',
  pulse: '#e5484d',
  orbit: '#7c5cff',
  retro: '#e0528d',
};

// The first match wins
const BY_PROFESSION = [
  [/film|video|photograph|actor|theat|music/i, ['spotlight', 'retro', 'velvet']],
  [/design|artist|animat|illustrat|creative|fashion|architect/i, ['atelier', 'velvet', 'pop', 'pulse']],
  [/market|sales|event|brand|social media|advertis|growth|sport|fitness/i, ['pulse', 'pop', 'prism']],
  [/develop|engineer|program|software|data|devops|security|full.?stack|back.?end|front.?end/i, ['nova', 'desktop', 'orbit', 'aura', 'prism']],
  [/teach|train|student|intern|coach|counsel|social work|travel/i, ['journey', 'pop', 'prism']],
];
const ANY = ['velvet', 'prism', 'atelier', 'aura', 'journey'];

const pickLook = (content, chosen) => {
  const jobs = [content.headline, ...content.experience.map((e) => e.role)].join(' ');
  const fitting = BY_PROFESSION.find(([pattern]) => pattern.test(jobs))?.[1] ?? ANY;
  const [number] = crypto.createHash('sha256').update(`${content.fullName}|${content.email}`).digest();
  const theme = Object.hasOwn(THEMES, chosen) ? chosen : fitting[number % fitting.length];
  return { theme, accentColor: THEMES[theme] };
};

module.exports = { THEMES, pickLook };
