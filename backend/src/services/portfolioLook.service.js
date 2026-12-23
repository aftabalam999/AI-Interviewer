/**
 * services/portfolioLook.service.js — the first look of a new website.
 *
 * The theme follows from the profession, and everything else from the person's
 * name, so two people rarely start with the same website. The owner can change
 * both in the editor. Ids must match the themes in
 * frontend/src/features/portfolio/themes.js.
 */

const crypto = require('crypto');

const THEMES = ['velvet', 'prism', 'nova', 'pulse'];
const COLORS = ['#c8a15a', '#2f5bff', '#12a07a', '#e5484d', '#7c5cff', '#f0743e', '#12a5bd', '#e0528d'];

// The first match wins
const BY_PROFESSION = [
  [/design|artist|photograph|film|video|animat|illustrat|creative|fashion/i, ['velvet', 'pulse', 'prism']],
  [/market|sales|event|brand|social media|advertis|growth|sport|fitness/i, ['pulse', 'prism']],
  [/develop|engineer|program|software|data|devops|security|full.?stack|back.?end|front.?end/i, ['nova', 'prism', 'velvet']],
];

const pickLook = (content) => {
  const hash = crypto.createHash('sha256').update(`${content.fullName}|${content.email}`).digest();
  const jobs = [content.headline, ...content.experience.map((e) => e.role)].join(' ');
  const themes = BY_PROFESSION.find(([pattern]) => pattern.test(jobs))?.[1] ?? ['velvet', 'prism'];
  return {
    theme: themes[hash[0] % themes.length],
    accentColor: COLORS[hash[1] % COLORS.length],
  };
};

module.exports = { THEMES, COLORS, pickLook };
