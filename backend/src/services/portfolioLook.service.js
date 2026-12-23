/**
 * services/portfolioLook.service.js — the first look of a new website.
 *
 * The theme follows from the profession, and everything else from the person's
 * name, so two people rarely start with the same website. The owner can change
 * both in the editor. Ids must match the themes in
 * frontend/src/features/portfolio/themes.js.
 */

const crypto = require('crypto');

const THEMES = ['swiss', 'split', 'poster', 'gazette', 'studio', 'manual'];
const COLORS = ['#d8391f', '#1f4fd8', '#0b6e4f', '#e2a300', '#c42d63', '#0f7a87', '#ef7a1a', '#5b3a8c'];

// The first match wins
const BY_PROFESSION = [
  [/design|artist|photograph|film|video|animat|illustrat|creative|fashion/i, ['studio', 'poster', 'swiss']],
  [/market|sales|event|brand|social media|advertis|growth/i, ['poster', 'swiss']],
  [/writ|journal|editor|content|research|law|legal|advocate|histor|scien/i, ['gazette', 'split']],
  [/teach|nurs|doctor|coach|counsel|human resource|\bhr\b|social work|account|manager|admin/i, ['split', 'gazette', 'swiss']],
  [/develop|engineer|program|software|data|devops|security|full.?stack|back.?end|front.?end/i, ['manual', 'swiss', 'studio']],
];

const pickLook = (content) => {
  const hash = crypto.createHash('sha256').update(`${content.fullName}|${content.email}`).digest();
  const jobs = [content.headline, ...content.experience.map((e) => e.role)].join(' ');
  const themes = BY_PROFESSION.find(([pattern]) => pattern.test(jobs))?.[1] ?? THEMES.filter((t) => t !== 'manual');
  return {
    theme: themes[hash[0] % themes.length],
    accentColor: COLORS[hash[1] % COLORS.length],
  };
};

module.exports = { THEMES, COLORS, pickLook };
