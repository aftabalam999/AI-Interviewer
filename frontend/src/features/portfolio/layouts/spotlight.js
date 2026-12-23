/** Spotlight: a dark cinema. Light follows the pointer, and your work rolls as credits. */

import { ribbon } from '../artwork.js';
import { block, description, el, escape, fitName, nameTitle, readingText, reveal, wordWidth } from '../html.js';
import { projectIcon } from '../icons.js';
import { contactLinks, extras, headlineAndPlace, job, projectTitle } from '../parts.js';

export default {
  fonts: 'Jost:wght@300;400;500;600',

  body: (c, p) => block(
    el('header data-pointer',
      '<div class="beam" aria-hidden="true"></div>',
      el('nav aria-label="Contact"', contactLinks(c)),
      el('div class="title"',
        c.photo && `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`,
        '<p class="starring" data-reveal>Starring</p>',
        nameTitle(c.name),
        `<p class="headline" ${reveal(8)}>${headlineAndPlace(c)}</p>`,
      ),
    ),
    el('main',
      c.summary && el('section class="about"', readingText(c.summary, 'statement')),
      c.projects.map((x) => el('section class="scene" data-scroll="read"',
        el('div class="screen"', ribbon(x.name || x.description, p.accent, p.second), `<span class="glyph">${projectIcon(x)}</span>`),
        el(`div class="words" ${reveal()}`, projectTitle(x, 'h2'), description(x.description), x.tech && `<p class="tech">${escape(x.tech)}</p>`),
      )),
      c.experience.length > 0 && el('section class="credits"', `<h2 ${reveal()}>Experience</h2>`,
        c.experience.map(job).map((e) => el(`article ${reveal()}`, el('div', `<h3>${e.title}</h3>`, `<p>${e.when}</p>`), el('div', `<p class="where">${e.place}</p>`, e.text)))),
      c.skills.length > 0 && el('section class="credits"', `<h2 ${reveal()}>Skills</h2>`,
        c.skills.map((g) => el(`article ${reveal()}`, `<h3>${escape(g.category || 'Special skills')}</h3>`, el('ul class="cast"', g.items.map((s) => `<li>${escape(s)}</li>`))))),
      (c.education.length > 0 || c.sections.length > 0) && el('section class="more"', extras(c, 'entry')),
    ),
    c.contacts.length > 0 && el('footer data-pointer', '<div class="beam" aria-hidden="true"></div>', `<p class="invite" ${reveal()}>To be continued</p>`, el(`p class="ways" ${reveal(1)}`, contactLinks(c))),
  ),

  css: (p, c) => `.site {
  --edge: clamp(20px, 5vw, 92px);
  background: #060607;
  color: #f1efec;
  font: 300 18px/1.65 "Jost", Futura, system-ui, sans-serif;
}
h3 { font-size: clamp(20px, 1.6vw, 25px); font-weight: 500; line-height: 1.3; }
nav, .ways { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 30px; }
nav a, .ways a { display: inline-flex; align-items: center; gap: 9px; font-weight: 400; overflow-wrap: anywhere; transition: color 0.3s; }
nav a:hover, .ways a:hover { color: ${p.bright}; }

/* The light: a cone from above that ends where the pointer is */
header, footer { position: relative; overflow: clip; }
header { display: flex; flex-direction: column; min-height: 100vh; padding: 28px var(--edge) 8vh; }
.beam { position: absolute; inset: 0; background:
  radial-gradient(circle 34vmax at calc(50% + var(--x, 0) * 42%) calc(54% + var(--y, 0) * 34%), ${p.accent}d9, ${p.accent}4d 46%, transparent),
  radial-gradient(circle 15vmax at calc(50% + var(--x, 0) * 42%) calc(54% + var(--y, 0) * 34%), #ffffff80, transparent); }
.beam::before { content: ""; position: absolute; inset: 0; background: conic-gradient(from calc(158deg - var(--x, 0) * 30deg) at 50% -14vh, transparent, ${p.light}8c 22deg, transparent 44deg); mask-image: linear-gradient(#000, transparent 72%); }
header > :not(.beam), footer > :not(.beam) { position: relative; }
.title { margin: auto 0; text-align: center; }
.title img { width: 128px; height: 128px; margin-bottom: 26px; border-radius: 50%; object-fit: cover; filter: grayscale(1) contrast(1.1); }
.starring { font-size: clamp(19px, 1.6vw, 25px); }
h1 { margin: 12px 0 18px; font-size: min(26vh, ${fitName(c.name.toUpperCase(), 122, 17)}vw); font-weight: 500; line-height: 1.02; text-transform: uppercase; }
h1 .close { margin: 0; }
.headline { font-size: clamp(20px, 1.9vw, 30px); }

.about { padding: clamp(100px, 20vh, 220px) var(--edge); }
.statement { max-width: 25em; margin: 0 auto; font-size: clamp(26px, 3.2vw, 52px); font-weight: 400; line-height: 1.3; letter-spacing: -0.02em; text-align: center; }

/* Projects: the curtain opens to a wide screen */
.scene { position: relative; display: flex; align-items: flex-end; min-height: 100vh; margin-bottom: 4vh; padding: 0 var(--edge) 11vh; }
.screen { position: absolute; inset: 7vh 0; overflow: hidden; background: radial-gradient(ellipse at 60% 30%, ${p.deep}, #0b0b0d 72%); clip-path: inset(0 calc(max(0, 0.6 - var(--p, 1)) * 72%)); }
.screen::after { content: ""; position: absolute; inset: 0; background: linear-gradient(transparent 34%, #060607e6); }
.art { width: 100%; height: 100%; transform: scale(calc(1.32 - var(--p, 1) * 0.3)); }
.glyph { position: absolute; top: 34px; right: var(--edge); color: ${p.bright}; font-size: 48px; }
.words { position: relative; max-width: 820px; }
.scene h2 { margin-bottom: 14px; font-size: clamp(46px, 7.6vw, 128px); font-weight: 500; line-height: 0.96; letter-spacing: -0.045em; }
.scene h2 .icon { width: 0.5em; color: ${p.bright}; }
.words ul { padding-left: 1.1em; list-style: disc; }
.tech { margin-top: 10px; color: ${p.bright}; font-weight: 400; }

/* Credits meet in the middle */
.credits { padding: clamp(90px, 16vh, 180px) var(--edge) 0; }
.credits h2 { margin-bottom: 56px; font-size: clamp(38px, 5vw, 82px); font-weight: 400; line-height: 1; letter-spacing: -0.035em; text-align: center; }
.credits article { display: grid; grid-template-columns: 1fr 1.25fr; gap: 44px; max-width: 1080px; margin: 0 auto 46px; }
.credits article > :first-child { color: ${p.bright}; text-align: right; }
.credits article > div:first-child p { color: #aaa69f; }
.where { font-size: clamp(20px, 1.6vw, 25px); font-weight: 500; line-height: 1.3; }
.credits ul:not(.cast) { margin-top: 8px; padding-left: 1.1em; list-style: disc; color: #cfccc6; }
.cast { padding: 0; list-style: none; font-size: clamp(20px, 1.6vw, 25px); font-weight: 400; line-height: 1.5; }
.more { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 50px; max-width: 1160px; margin: 0 auto; padding: clamp(90px, 16vh, 180px) var(--edge) 0; text-align: center; }
.entry > .icon { margin-bottom: 14px; color: ${p.bright}; font-size: 32px; }
.entry ul { padding: 0; list-style: none; }

footer { display: flex; flex-direction: column; justify-content: center; min-height: 92vh; margin-top: 90px; padding: 60px var(--edge); text-align: center; }
.invite { font-size: clamp(48px, 9.4vw, 168px); font-weight: 500; line-height: 0.98; letter-spacing: -0.05em; }
.ways { margin-top: 44px; font-size: 20px; }

@media (max-width: 860px) {
  h1 { font-size: min(18vw, ${(116 / wordWidth(c.name.toUpperCase())).toFixed(1)}vw); }
  .scene { min-height: 82vh; }
  .credits article { grid-template-columns: minmax(0, 1fr); gap: 6px; text-align: center; }
  .credits article > :first-child { text-align: center; }
  .credits ul:not(.cast) { padding: 0; list-style: none; }
}
`,
};
