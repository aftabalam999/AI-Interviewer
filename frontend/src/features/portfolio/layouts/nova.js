/** Nova: a landscape of light, glowing cards and running logos. */

import { dateRange, hasText, joinText, splitList } from '../../../utils/resumeText.js';
import { contours } from '../artwork.js';
import { block, description, el, escape, link, fitName, nameTitle, readingText, reveal, safeUrl, wordWidth } from '../html.js';
import { icon, projectIcon, skillIcon } from '../icons.js';

// Repeated until the row is wider than any screen, then once more for the loop
const runningRow = (skills) => {
  const half = Array.from({ length: Math.ceil(14 / skills.length) }, () => skills).flat()
    .map(([skill, category]) => `<span>${skillIcon(skill, category)} ${escape(skill)}</span>`).join('');
  return `<div class="row" aria-hidden="true"><div>${half}${half}</div></div>`;
};

export default {
  fonts: 'Unbounded:wght@300;400;500&family=Onest:wght@300;400;500;600',

  body: (c, p) => {
    const skills = c.skills.flatMap((g) => g.items.map((s) => [s, g.category]));
    const middle = Math.ceil(skills.length / 2);
    return block(
      el('header data-scroll="pin"', el('div class="stage"',
        `<canvas class="scene" data-scene="field" data-colors="${p.night},${p.bright},${p.light}" aria-hidden="true"></canvas>`,
        el('div class="title"',
          c.photo && `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`,
          nameTitle(c.name),
          (c.headline || c.location) && `<p class="headline" ${reveal(6)}>${[c.headline, c.location].filter(Boolean).join(', ')}</p>`,
          el(`nav aria-label="Contact" ${reveal(8)}`, c.contacts.map((x) => link(x.href, `${x.icon}<span>${x.text}</span>`))),
        ),
      )),
      el('main',
        c.summary && el('section class="about"', readingText(c.summary, 'statement')),

        skills.length > 0 && el('div class="rows"', runningRow(skills.slice(0, middle)), skills.length > 1 && runningRow(skills.slice(middle))),

        c.projects.length > 0 && el('section class="projects"',
          `<h2 ${reveal()}>Things I’ve built</h2>`,
          el('div class="grid"', c.projects.map((x, i) => el(`article class="lit" data-tilt ${reveal(i % 2)}`,
            el('div class="cover"', contours(x.name || x.description, p.bright, p.second), `<span class="glyph">${projectIcon(x)}</span>`),
            el('div class="text"',
              `<h3>${safeUrl(x.link) ? link(safeUrl(x.link), `${escape(x.name || 'Project')} ${icon('arrowUpRight')}`) : escape(x.name)}</h3>`,
              description(x.description),
              hasText(x.tech) && el('ul class="chips"', splitList(x.tech).map((t) => `<li>${skillIcon(t)} ${escape(t)}</li>`)),
            ),
          )))),

        c.experience.length > 0 && el('section class="career"',
          `<h2 ${reveal()}>Experience</h2>`,
          el('ol data-scroll="read"', c.experience.map((e) => el(`li ${reveal()}`,
            `<p class="when">${escape(dateRange(e))}</p>`,
            `<h3>${escape(e.role || e.company)}</h3>`,
            `<p class="where">${escape(joinText([e.role ? e.company : '', e.location], ', '))}</p>`,
            description(e.description),
          )))),

        el('section class="grid facts"',
          c.skills.map((g, i) => el(`div class="lit" data-tilt ${reveal(i % 2)}`, el('div class="text"', `<h3>${escape(g.category || 'Skills')}</h3>`, el('ul class="chips"', g.items.map((s) => `<li>${skillIcon(s, g.category)} ${escape(s)}</li>`))))),
          c.education.length > 0 && el(`div class="lit" data-tilt ${reveal()}`, el('div class="text"', `<h3>${icon('graduationCap')} Education</h3>`, c.education.map((e) => el('div class="entry"',
            `<h4>${escape(e.degree || e.school)}</h4>`,
            `<p>${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</p>`,
            description(e.description),
          )))),
          c.sections.map((s, i) => el(`div class="lit" data-tilt ${reveal(i % 2)}`, el('div class="text"', `<h3>${icon('award')} ${escape(s.title || 'More')}</h3>`, description(s.content)))),
        ),
      ),
      c.contacts.length > 0 && el('footer',
        `<p class="invite" ${reveal()}>Build something with me</p>`,
        el(`p class="ways" ${reveal(1)}`, c.contacts.map((x) => link(x.href, `${x.icon} ${x.text}`))),
      ),
    );
  },

  css: (p, c) => `.site {
  --edge: clamp(20px, 5vw, 92px);
  --display: "Unbounded", system-ui, sans-serif;
  background: ${p.night};
  color: #e9ebf2;
  font: 300 18px/1.65 "Onest", system-ui, sans-serif;
}
h2 { font: 400 clamp(27px, 3.7vw, 58px)/1.12 var(--display); letter-spacing: -0.05em; }
h3 { font: 400 clamp(18px, 1.5vw, 23px)/1.3 var(--display); letter-spacing: -0.04em; }
h3 .icon { color: ${p.bright}; }
ul { padding-left: 1.1em; list-style: disc; }
li::marker { color: ${p.bright}; }

/* Opening: you rise over the landscape while you scroll */
header { height: 160vh; }
.stage { position: sticky; top: 0; height: 100vh; min-height: 560px; overflow: clip; }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; transform: scale(calc(1 + var(--p, 0) * 0.55)); transform-origin: 50% 42%; }
.stage::before { content: ""; position: absolute; z-index: 1; inset: 0; background: radial-gradient(ellipse 70% 38% at 50% 44%, ${p.accent}59, transparent), linear-gradient(transparent 70%, ${p.night}); pointer-events: none; }
.title { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 84%; padding: 24px var(--edge); text-align: center; transform: translateY(calc(var(--p, 0) * -16vh)); opacity: calc(1 - var(--p, 0) * 1.15); }
.title img { width: 112px; height: 112px; margin-bottom: 28px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 0 1px ${p.bright}, 0 0 70px ${p.accent}; }
h1 { font: 400 min(22vh, ${fitName(c.name, 112)}vw)/1.04 var(--display); letter-spacing: -0.075em; }
.headline { max-width: 32em; margin-top: 22px; font-size: clamp(18px, 1.6vw, 25px); line-height: 1.4; }
nav, .ways { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 34px; }
nav a, .ways a { display: inline-flex; align-items: center; gap: 10px; max-width: 100%; padding: 12px 20px; border-radius: 14px; background: ${p.deep}b3; box-shadow: inset 0 0 0 1px ${p.bright}4d; font-size: 16px; font-weight: 400; overflow-wrap: anywhere; backdrop-filter: blur(12px); transition: background 0.4s, color 0.4s, box-shadow 0.5s; }
nav a:hover, .ways a:hover { background: ${p.accent}; color: ${p.onAccent}; box-shadow: 0 0 44px ${p.accent}99; }

.about, .projects, .career, .facts { padding: clamp(80px, 13vh, 150px) var(--edge) 0; }
.statement { max-width: 27em; margin: 0 auto; font-size: clamp(25px, 2.9vw, 46px); font-weight: 400; line-height: 1.32; letter-spacing: -0.025em; text-align: center; }

/* Logos run past, in opposite directions */
.rows { display: grid; gap: 14px; margin-top: clamp(80px, 13vh, 150px); overflow: clip; mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); }
.row > div { display: flex; width: max-content; animation: run 46s linear infinite; }
.row:nth-child(even) > div { animation-direction: reverse; }
.row span { display: inline-flex; align-items: center; gap: 13px; margin-right: 14px; padding: 17px 28px; border-radius: 18px; background: ${p.deep}8c; font-size: 20px; white-space: nowrap; }
.row .icon { color: ${p.bright}; font-size: 27px; }
@keyframes run { to { transform: translateX(-50%); } }

/* Cards with an edge that lights up under the pointer */
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.grid > :last-child:nth-child(odd) { grid-column: 1 / -1; }
.projects h2 { margin-bottom: 48px; }
.lit { position: relative; border-radius: 26px; background: #ffffff1a; transform: perspective(1400px) rotateY(calc(var(--x, 0) * 4deg)) rotateX(calc(var(--y, 0) * -4deg)); transition: transform 0.5s var(--ease), translate 1.1s var(--ease), opacity 1s; }
.lit::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(380px circle at calc(50% + var(--x, 0) * 50%) calc(50% + var(--y, 0) * 50%), ${p.bright}, transparent); opacity: 0; transition: opacity 0.5s; }
.lit:hover::before { opacity: 1; }
.lit::after { content: ""; position: absolute; inset: 1px; border-radius: 25px; background: linear-gradient(160deg, ${p.deep}, ${p.night} 70%); }
.lit > * { position: relative; z-index: 1; }
.cover { height: clamp(200px, 21vw, 340px); margin: 1px; overflow: hidden; border-radius: 25px 25px 0 0; mask-image: linear-gradient(#000 45%, transparent); }
.art { width: 100%; height: 100%; transform: scale(1.06) translate(calc(var(--x, 0) * -16px), calc(var(--y, 0) * -10px)); transition: transform 0.8s var(--ease); }
.glyph { position: absolute; inset: 0; margin: auto; display: grid; place-items: center; width: 84px; height: 84px; border-radius: 24px; background: ${p.night}cc; box-shadow: inset 0 0 0 1px ${p.bright}66, 0 0 60px ${p.accent}b3; color: ${p.bright}; font-size: 36px; }
.text { padding: clamp(22px, 2.3vw, 36px); }
.text > h3 { display: flex; align-items: center; gap: 11px; margin-bottom: 14px; }
.projects .text > h3 { font-size: clamp(21px, 1.9vw, 30px); }
.text h3 a { display: inline-flex; align-items: center; gap: 8px; }
.text h3 a::after { content: ""; position: absolute; inset: -400px 0 0; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; padding: 0; list-style: none; }
.chips li { display: inline-flex; align-items: center; gap: 9px; padding: 8px 14px; border-radius: 11px; background: ${p.bright}1f; font-size: 16px; font-weight: 400; }
.chips .icon { color: ${p.bright}; }
.entry + .entry { margin-top: 18px; }
h4 { font-weight: 500; font-size: 18px; }

/* Career: a beam of light runs down the line */
.career { display: grid; grid-template-columns: 1fr 1.6fr; gap: 44px; }
.career h2 { position: sticky; top: 12vh; align-self: start; }
.career ol { position: relative; margin: 0; padding: 0 0 0 clamp(30px, 4vw, 62px); list-style: none; }
.career ol::before, .career ol::after { content: ""; position: absolute; top: 8px; bottom: 0; left: 0; width: 2px; background: #ffffff1f; }
.career ol::after { background: linear-gradient(transparent, ${p.bright}); box-shadow: 0 0 22px ${p.accent}; transform: scaleY(var(--p, 1)); transform-origin: top; }
.career ol > li { padding-bottom: 58px; }
.when { color: ${p.bright}; font-weight: 500; }
.career h3 { margin: 6px 0 4px; font-size: clamp(20px, 1.9vw, 29px); }
.where { margin-bottom: 14px; color: #a7acbb; }

footer { margin-top: 130px; padding: clamp(90px, 18vh, 210px) var(--edge); background: radial-gradient(ellipse 80% 90% at 50% 118%, ${p.accent}, transparent); text-align: center; }
.invite { font: 400 clamp(33px, 6.6vw, 112px)/1.06 var(--display); letter-spacing: -0.07em; text-wrap: balance; }

@media (max-width: 860px) {
  h1 { font-size: min(13vw, ${(98 / wordWidth(c.name)).toFixed(1)}vw); }
  .grid, .career { grid-template-columns: minmax(0, 1fr); }
  .career h2 { position: static; }
  .grid > :last-child:nth-child(odd) { grid-column: auto; }
  .cover { height: 210px; }
  .row span { padding: 13px 20px; font-size: 17px; }
}
`,
};
