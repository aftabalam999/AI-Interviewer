/** Atelier: a fashion house's catalogue. Quiet paper, large pictures, thin letters. */

import { discs } from '../artwork.js';
import { block, description, el, escape, fitName, nameTitle, readingText, reveal, wordWidth } from '../html.js';
import { projectIcon } from '../icons.js';
import { contactLinks, extras, job, projectTitle, skillList } from '../parts.js';

export default {
  fonts: 'Cormorant:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Hanken+Grotesk:wght@300;400;500',

  body: (c, p) => {
    const colors = [p.accent, p.light, p.second, '#ffffff'];
    return block(
      el('header data-scroll="pin"', el('div class="stage"',
        el('nav aria-label="Contact"', contactLinks(c)),
        el('div class="arch"', c.photo ? `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">` : discs(c.name, colors)),
        nameTitle(c.name),
        el('div class="caption"', `<p>${c.headline}</p>`, `<p>${c.location}</p>`),
      )),
      el('main',
        c.summary && el('section class="about"', readingText(c.summary, 'statement')),
        c.projects.length > 0 && el('section class="collection"',
          `<h2 ${reveal()}>The collection</h2>`,
          el('div class="wall"', c.projects.map((x) => el('article data-scroll="read"',
            el('div class="frame" data-reveal', discs(x.name || x.description, colors), `<span class="glyph">${projectIcon(x)}</span>`),
            el('div data-reveal', projectTitle(x), description(x.description), x.tech && `<p class="tech">${escape(x.tech)}</p>`),
          )))),
        c.experience.length > 0 && el('section class="career"',
          `<h2 ${reveal()}>Experience</h2>`,
          el('div', c.experience.map(job).map((e) => el(`article ${reveal()}`, `<h3>${e.title}</h3>`, `<p class="where">${[e.place, e.when].filter(Boolean).join('<br>')}</p>`, el('div', e.text))))),
        c.skills.length > 0 && el('section class="skills"',
          `<h2 ${reveal()}>Craft</h2>`,
          el('div', c.skills.map((g, i) => el(`div ${reveal(i)}`, g.category && `<h3>${escape(g.category)}</h3>`, skillList(g.items, g.category))))),
        (c.education.length > 0 || c.sections.length > 0) && el('section class="more"', extras(c, 'entry')),
      ),
      c.contacts.length > 0 && el('footer', `<p class="invite" ${reveal()}>Yours, <em>${escape(c.name.split(/\s+/)[0])}</em></p>`, el(`p class="ways" ${reveal(1)}`, contactLinks(c))),
    );
  },

  css: (p, c) => `.site {
  --edge: clamp(20px, 4.5vw, 84px);
  --serif: "Cormorant", Garamond, Georgia, serif;
  background: color-mix(in srgb, ${p.pale} 40%, #f4f5f4);
  color: ${p.night};
  font: 300 17px/1.7 "Hanken Grotesk", system-ui, sans-serif;
}
h2 { font: italic 300 clamp(48px, 7.4vw, 124px)/0.95 var(--serif); letter-spacing: -0.04em; }
h3 { font: 400 clamp(27px, 2.4vw, 38px)/1.12 var(--serif); letter-spacing: -0.015em; }
ul { padding-left: 1.1em; list-style: disc; }
nav a, .ways a { display: inline-flex; align-items: center; gap: 8px; padding-bottom: 2px; background: linear-gradient(currentColor, currentColor) 100% 100% / 0 1px no-repeat; transition: background-size 0.6s var(--ease); }
nav a:hover, .ways a:hover { background-position: 0 100%; background-size: 100% 1px; }

/* Opening: the arch grows until the picture fills the screen */
header { height: 190vh; }
.stage { position: sticky; top: 0; height: 100vh; min-height: 580px; overflow: clip; }
nav { position: relative; z-index: 2; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 30px; padding: 26px var(--edge); font-size: 16px; font-weight: 400; opacity: calc(1 - var(--p, 0) * 3); }
.arch { position: absolute; bottom: 0; left: 50%; width: calc(34vw + var(--p, 0) * 66vw); height: calc(78% + var(--p, 0) * 22%); overflow: hidden; border-radius: calc((1 - var(--p, 0)) * 50vw) calc((1 - var(--p, 0)) * 50vw) 0 0; background: ${p.pale}; transform: translateX(-50%); }
.arch > * { width: 100%; height: 100%; object-fit: cover; }
.arch img { filter: grayscale(1); opacity: calc(0.38 + var(--p, 0) * 0.62); }
h1 { position: absolute; z-index: 1; top: 50%; left: 0; width: 100%; padding: 0 var(--edge); font: 300 min(38vh, ${fitName(c.name, 196)}vw)/0.86 var(--serif); letter-spacing: -0.055em; text-align: center; transform: translateY(calc(-50% - var(--p, 0) * 60vh)); }
.caption { position: absolute; z-index: 1; right: var(--edge); bottom: 34px; left: var(--edge); display: flex; justify-content: space-between; gap: 34vw; font: 400 clamp(20px, 1.7vw, 27px)/1.25 var(--serif); opacity: calc(1 - var(--p, 0) * 3); }
.caption > * { flex: 1; }
.caption > :last-child { text-align: right; }

main > section { padding: clamp(90px, 16vh, 190px) var(--edge) 0; }
.statement { max-width: 21em; margin: 0 auto; font: 300 clamp(31px, 4.1vw, 68px)/1.14 var(--serif); letter-spacing: -0.025em; text-align: center; }

/* Pictures of different sizes that move at different speeds */
.wall { display: grid; grid-template-columns: repeat(12, 1fr); gap: 80px 24px; margin-top: 60px; }
.wall article { grid-column: 1 / span 7; transform: translateY(calc((0.5 - var(--p, 0.5)) * 60px)); }
.wall article:nth-child(even) { grid-column: 9 / -1; margin-top: 190px; transform: translateY(calc((0.5 - var(--p, 0.5)) * 220px)); }
.wall article:nth-child(4n + 3) { grid-column: 2 / span 6; }
.frame { position: relative; aspect-ratio: 5 / 4; margin-bottom: 22px; overflow: hidden; background: ${p.pale}; transition: clip-path 1.6s var(--ease), opacity 1s; }
.wall article:nth-child(even) .frame { aspect-ratio: 3 / 4; border-radius: 50vw 50vw 0 0; }
.motion .frame[data-reveal] { clip-path: inset(100% 0 0); opacity: 1; translate: none; }
.motion .frame[data-reveal].in { clip-path: inset(0); }
.frame .art { width: 100%; height: 100%; scale: 1.2; transform: translateY(calc((var(--p, 0.5) - 0.5) * 60px)); }
.glyph { position: absolute; right: 24px; bottom: 24px; color: ${p.night}; font-size: 38px; }
.wall h3 { margin-bottom: 8px; font-size: clamp(32px, 3.4vw, 56px); }
.wall h3 .icon { width: 0.55em; }
.wall p, .wall ul { max-width: 34em; }
.tech { margin-top: 8px; color: ${p.ink}; font-weight: 400; }

.career article { display: grid; grid-template-columns: 1.2fr 0.8fr 1.6fr; gap: 10px 36px; padding: 34px 0; border-top: 1px solid ${p.night}4d; }
.career h2, .skills h2 { margin-bottom: 54px; }
.where { color: ${p.ink}; font-weight: 400; }
.skills > div { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr)); gap: 44px; }
.chips { margin-top: 14px; padding: 0; list-style: none; }
.chips li { display: flex; align-items: center; gap: 14px; padding: 11px 0; border-top: 1px solid ${p.night}26; font-size: 18px; transition: padding 0.6s var(--ease); }
.chips li:hover { padding-left: 14px; }
.chips .icon { color: ${p.ink}; font-size: 20px; }
.more { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr)); gap: 44px; }
.entry { padding-top: 24px; border-top: 1px solid ${p.night}4d; }
.entry > .icon { margin-bottom: 14px; color: ${p.ink}; font-size: 26px; }

footer { margin-top: clamp(100px, 18vh, 210px); padding: clamp(80px, 14vh, 170px) var(--edge) 60px; background: ${p.deep}; color: ${p.pale}; text-align: center; }
.invite { font: 300 clamp(58px, 12vw, 210px)/0.9 var(--serif); letter-spacing: -0.05em; }
.ways { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 36px; margin-top: 60px; font-size: 18px; }
.ways a { overflow-wrap: anywhere; }

@media (max-width: 860px) {
  .arch { width: calc(74vw + var(--p, 0) * 26vw); height: calc(60% + var(--p, 0) * 40%); }
  h1 { top: 30%; font-size: min(27vw, ${(172 / wordWidth(c.name)).toFixed(1)}vw); }
  .caption { bottom: 20px; justify-content: center; gap: 0 12px; padding: 12px 16px; background: color-mix(in srgb, ${p.pale} 40%, #f4f5f4); }
  .wall { display: block; }
  .wall article, .wall article:nth-child(even) { margin: 0 0 64px; transform: none; }
  .career article { grid-template-columns: minmax(0, 1fr); }
}
`,
};
