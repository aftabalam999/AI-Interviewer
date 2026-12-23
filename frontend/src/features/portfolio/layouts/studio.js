/** Studio: a dark room with large artworks, one for every project. */

import { dateRange, hasText, joinText } from '../../../utils/resumeText.js';
import { artwork } from '../artwork.js';
import { block, description, el, escape, link, safeUrl, wordWidth } from '../html.js';

export default {
  fonts: 'Bricolage+Grotesque:opsz,wght@12..96,300;12..96,400;12..96,700',

  body: (c, p) => {
    const colors = [p.accent, p.second, p.pale, p.deep];
    return block(
      el('header',
        c.photo
          ? `<img class="art" src="${c.photo}" alt="${escape(c.name)}" referrerpolicy="no-referrer">`
          : artwork(c.name, colors, 5, 7, 'art'),
        el('div class="intro"',
          el('p class="contacts"', c.contacts.map((x) => link(x.href, x.text))),
          `<h1>${escape(c.name)}</h1>`,
          (c.headline || c.location) && `<p class="headline">${[c.headline, c.location].filter(Boolean).join(', ')}</p>`,
          c.summary && `<p class="summary">${c.summary}</p>`,
        ),
      ),
      el('main',
        // A strip that scrolls sideways
        c.projects.length > 0 && el('section class="strip" tabindex="0" aria-label="Projects"', c.projects.map((x) => el('article',
          artwork(x.name || x.description, colors, 8, 5, 'cover'),
          `<h2>${safeUrl(x.link) ? link(safeUrl(x.link), escape(x.name || 'Project')) : escape(x.name)}</h2>`,
          description(x.description),
          hasText(x.tech) && `<p class="tech">${escape(x.tech)}</p>`,
        ))),
        c.experience.length > 0 && el('section class="work"', '<h2>Work</h2>', el('div',
          c.experience.map((e, i) => el(`details${i === 0 ? ' open' : ''}`,
            el('summary', `<strong>${escape(e.role || e.company)}</strong>`, `<span>${escape(e.role ? e.company : e.location)}</span>`, `<span>${escape(dateRange(e))}</span>`),
            description(e.description) || (hasText(e.location) && `<p>${escape(e.location)}</p>`),
          )))),
        el('div class="facts"',
          c.skills.map((g) => el('section', `<h2>${escape(g.category || 'Skills')}</h2>`, el('ul', g.items.map((s) => `<li>${escape(s)}</li>`)))),
          c.education.length > 0 && el('section', '<h2>Education</h2>', c.education.map((e) => block(
            `<h3>${escape(e.degree || e.school)}</h3>`,
            `<p>${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</p>`,
            description(e.description),
          ))),
          c.sections.map((s) => el('section', `<h2>${escape(s.title || 'More')}</h2>`, description(s.content))),
        ),
      ),
    );
  },

  css: (p, c) => `.site {
  --edge: clamp(20px, 4vw, 72px);
  background: ${p.deep};
  color: ${p.pale};
  font: 300 19px/1.55 "Bricolage Grotesque", system-ui, sans-serif;
}
.site a { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; }
.site a:hover { color: ${p.light}; }

header { display: grid; grid-template-columns: 2fr 3fr; min-height: 100vh; }
.art { display: block; width: 100%; height: 100%; max-height: 100vh; object-fit: cover; }
.intro { display: flex; flex-direction: column; min-width: 0; padding: 28px var(--edge) var(--edge); }
.contacts { display: flex; flex-wrap: wrap; gap: 4px 28px; margin-bottom: 64px; font-size: 17px; }
h1 { margin-top: auto; font-size: min(clamp(50px, 8vw, 136px), ${(96 / wordWidth(c.name)).toFixed(1)}vw); font-weight: 400; line-height: 0.9; letter-spacing: -0.055em; }
.headline { margin-top: 22px; font-size: clamp(22px, 2.2vw, 32px); line-height: 1.25; }
.summary { max-width: 32em; margin-top: 18px; opacity: 0.8; white-space: pre-line; }

/* Projects, side by side */
.strip { display: flex; gap: 28px; padding: 88px var(--edge) 28px; overflow-x: auto; scroll-snap-type: x proximity; scroll-padding: var(--edge); scrollbar-color: ${p.accent} transparent; }
.strip article { flex: 0 0 min(620px, 82vw); scroll-snap-align: start; }
.cover { display: block; width: 100%; aspect-ratio: 8 / 5; }
.strip h2 { margin: 18px 0 6px; font-size: 32px; font-weight: 400; line-height: 1.1; letter-spacing: -0.03em; }
.tech { margin-top: 6px; opacity: 0.65; }
ul { padding-left: 1.1em; }

/* Work opens and closes */
.work { display: grid; grid-template-columns: 1fr 3fr; gap: 24px; padding: 88px var(--edge) 0; }
.work > h2, .facts h2 { font-size: 24px; font-weight: 400; line-height: 1.3; letter-spacing: -0.02em; }
details { border-top: 1px solid ${p.accent}; }
summary { display: grid; grid-template-columns: 4fr 3fr 2fr auto; gap: 4px 20px; padding: 18px 0; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary::after { content: "+"; width: 1ch; font-size: 26px; line-height: 1; }
details[open] summary::after { content: "\\2212"; }
summary strong { font-weight: 700; }
summary:hover { color: ${p.light}; }
details > :not(summary) { max-width: 38em; padding-bottom: 26px; }
details > p:not(summary) { padding-left: 0; }

.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap: 48px 36px; padding: 88px var(--edge) 110px; }
.facts h2 { margin-bottom: 12px; color: ${p.light}; }
.facts ul { padding: 0; list-style: none; }
h3 { font-size: 19px; font-weight: 700; line-height: 1.35; }

@media (max-width: 860px) {
  header { display: block; min-height: 0; }
  .art { height: 46vh; }
  h1 { font-size: min(76px, ${(155 / wordWidth(c.name)).toFixed(1)}vw); }
  .contacts { margin-bottom: 40px; }
  .work { grid-template-columns: 1fr; }
  .work, .facts, .strip { padding-top: 64px; }
  summary { grid-template-columns: 1fr auto; }
  summary span { grid-column: 1; }
  summary::after { grid-column: 2; grid-row: 1; }
}
`,
};
