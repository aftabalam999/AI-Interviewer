/** Swiss: one huge name, a strict grid, thin lines. No boxes, no decoration. */

import { dateRange, hasText, joinText } from '../../../utils/resumeText.js';
import { block, description, el, escape, lineWidth, link, safeUrl } from '../html.js';

const row = (title, ...body) => el('section class="row"', `<h2>${title}</h2>`, el('div', ...body));

export default {
  fonts: 'Schibsted+Grotesk:wght@400;500;700;900',

  body: (c) => block(
    el('header',
      el('div class="top"',
        el('p', c.headline || 'Portfolio', c.location && `<br>${c.location}`),
        el('p class="contacts"', c.contacts.map((x) => link(x.href, x.text))),
      ),
      `<h1>${escape(c.name)}</h1>`,
      (c.summary || c.photo) && el('div class="row intro"',
        c.photo ? `<img src="${c.photo}" alt="${escape(c.name)}" referrerpolicy="no-referrer">` : '<div class="mark"></div>',
        c.summary && `<p class="lead">${c.summary}</p>`,
      ),
    ),
    el('main',
      c.projects.length > 0 && row('Projects', c.projects.map((p) => el('article class="project"',
        safeUrl(p.link) ? `<h3>${link(safeUrl(p.link), escape(p.name || 'Project'))}</h3>` : `<h3>${escape(p.name)}</h3>`,
        el('div', description(p.description), hasText(p.tech) && `<p class="quiet">${escape(p.tech)}</p>`),
      ))),
      c.experience.length > 0 && row('Experience', c.experience.map((e) => el('article class="entry"',
        `<p class="quiet">${escape(dateRange(e))}</p>`,
        el('div',
          `<h3>${escape(e.role || e.company)}</h3>`,
          hasText(e.role && e.company, e.location) && `<p>${escape(joinText([e.role ? e.company : '', e.location], ', '))}</p>`,
          description(e.description),
        ),
      ))),
      c.skills.length > 0 && row('Skills', c.skills.map((g) => el('p class="skills"',
        hasText(g.category) && `<span class="quiet">${escape(g.category)}</span>`,
        escape(g.items.join(', ')),
      ))),
      c.education.length > 0 && row('Education', c.education.map((e) => el('article class="entry"',
        `<p class="quiet">${escape(dateRange(e))}</p>`,
        el('div', `<h3>${escape(e.degree || e.school)}</h3>`, `<p>${escape(joinText([e.degree ? e.school : '', e.location], ', '))}</p>`, description(e.description)),
      ))),
      c.sections.map((s) => row(escape(s.title || 'More'), description(s.content))),
    ),
  ),

  css: (p, c) => `.site {
  --accent: ${p.accent};
  --edge: clamp(20px, 3.2vw, 56px);
  padding: 28px var(--edge) 96px;
  background: #ffffff;
  color: #0b0b0b;
  font: 400 18px/1.5 "Schibsted Grotesk", Helvetica, Arial, sans-serif;
}
.site ::selection { background: var(--accent); }

.top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px 48px; font-weight: 500; }
.contacts { display: flex; flex-wrap: wrap; gap: 2px 24px; }
.contacts a, h3 a { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.contacts a:hover, h3 a:hover { background: var(--accent); text-decoration-color: transparent; color: ${p.onAccent}; }

/* The name fills the page: shorter names get larger letters */
h1 { margin: 14vh 0 6vh -0.05em; font-size: calc((100vw - 2 * var(--edge)) * ${Math.min(1.56 / lineWidth(c.name, 15), 0.25).toFixed(3)}); font-weight: 900; line-height: 0.86; letter-spacing: -0.055em; }

.row { display: grid; grid-template-columns: 1fr 3fr; gap: 24px clamp(24px, 4vw, 72px); padding: 18px 0 72px; border-top: 3px solid #0b0b0b; }
.row > :last-child { min-width: 0; }
.intro { border: 0; align-items: start; }
.intro img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; filter: grayscale(1) contrast(1.05); }
.mark { width: 100%; max-width: 150px; aspect-ratio: 1; background: var(--accent); }
.lead { max-width: 26em; font-size: clamp(22px, 2.7vw, 38px); line-height: 1.24; letter-spacing: -0.02em; white-space: pre-line; }

h2 { font-size: 18px; font-weight: 700; }
h3 { font-weight: 700; }
.quiet { color: #6d6d6d; }
ul { padding-left: 1.1em; }
article ul, article h3 + p + p { margin-top: 10px; }

.project { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 32px; padding: 22px 0 30px; border-top: 1px solid #0b0b0b; }
.project:first-child, .entry:first-child { padding-top: 0; border-top: 0; }
.project h3 { font-size: clamp(28px, 3.4vw, 48px); font-weight: 900; line-height: 1; letter-spacing: -0.035em; }
.project .quiet { margin-top: 10px; }

.entry { display: grid; grid-template-columns: 1fr 2fr; gap: 4px 32px; padding: 22px 0 30px; border-top: 1px solid #cfcfcf; }
.entry h3 { font-size: 22px; line-height: 1.25; }

.skills { padding-bottom: 20px; font-size: clamp(20px, 2.1vw, 28px); line-height: 1.3; letter-spacing: -0.01em; }
.skills .quiet { display: block; font-size: 18px; letter-spacing: 0; }

@media (max-width: 760px) {
  h1 { margin: 10vh 0 5vh -0.03em; }
  .row, .project, .entry { grid-template-columns: 1fr; }
  .row { padding-bottom: 56px; }
  .intro img { max-width: 260px; }
  .mark { max-width: 88px; }
}
`,
};
