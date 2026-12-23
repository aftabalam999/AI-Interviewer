/** Poster: letters as large as the screen allows, in flat blocks of colour. */

import { dateRange, hasText, joinText } from '../../../utils/resumeText.js';
import { artwork } from '../artwork.js';
import { block, description, el, escape, link, safeUrl, textWidth } from '../html.js';

// Every word gets its own line and size, so long and short names both fill the page
const bigWord = (word) => `<span style="--letters: ${Math.max(textWidth(word.toUpperCase()), 4.4).toFixed(1)}">${escape(word)}</span>`;

export default {
  fonts: 'Archivo:wdth,wght@75..125,400..900',

  body: (c, p) => block(
    el('header',
      `<h1>${c.name.split(/\s+/).map(bigWord).join(' ')}</h1>`,
      el('div class="under"',
        c.photo
          ? `<img src="${c.photo}" alt="${escape(c.name)}" referrerpolicy="no-referrer">`
          : artwork(c.name, [p.onAccent, p.accent, p.second, '#141414'], 6, 3, 'art'),
        el('div',
          (c.headline || c.location) && `<p class="headline">${[c.headline, c.location].filter(Boolean).join(', ')}</p>`,
          c.summary && `<p class="summary">${c.summary}</p>`,
        ),
      ),
    ),
    el('main',
      c.projects.map((x) => el('article class="project"',
        `<h2>${safeUrl(x.link) ? link(safeUrl(x.link), escape(x.name || 'Project')) : escape(x.name)}</h2>`,
        el('div', description(x.description), hasText(x.tech) && `<p class="tech">${escape(x.tech)}</p>`),
      )),
      c.experience.length > 0 && el('section class="work"', '<h2>Work</h2>',
        c.experience.map((e) => el('article',
          `<p class="dates">${escape(dateRange(e))}</p>`,
          el('div',
            `<h3>${escape(e.role || e.company)}</h3>`,
            hasText(e.role && e.company, e.location) && `<p>${escape(joinText([e.role ? e.company : '', e.location], ', '))}</p>`,
            description(e.description),
          ),
        ))),
      c.skills.length > 0 && el('section class="skills"', '<h2>Skills</h2>',
        `<p>${c.skills.flatMap((g) => g.items).map((s) => `<span>${escape(s)}</span>`).join(' ')}</p>`),
      (c.education.length > 0 || c.sections.length > 0) && el('section class="rest"',
        c.education.length > 0 && el('div', '<h2>Education</h2>', c.education.map((e) => block(
          `<h3>${escape(e.degree || e.school)}</h3>`,
          `<p>${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</p>`,
          description(e.description),
        ))),
        c.sections.map((s) => el('div', `<h2>${escape(s.title || 'More')}</h2>`, description(s.content))),
      ),
    ),
    c.contacts.length > 0 && el('footer', c.contacts.map((x) => link(x.href, x.text))),
  ),

  css: (p) => `.site {
  --edge: clamp(18px, 3vw, 48px);
  background: #f3f3f1;
  color: #141414;
  font: 400 19px/1.5 "Archivo", Helvetica, sans-serif;
}
h1, h2, footer { font-weight: 900; font-stretch: 125%; text-transform: uppercase; }

/* Name */
header { padding: 20px var(--edge) var(--edge); background: ${p.accent}; color: ${p.onAccent}; }
h1 { letter-spacing: -0.045em; }
h1 span { display: block; font-size: calc(107vw / var(--letters)); line-height: 0.83; white-space: nowrap; }
.under { display: grid; grid-template-columns: 1fr 1fr; align-items: end; gap: var(--edge); margin-top: 48px; }
.art, .under img { display: block; width: 100%; height: clamp(180px, 24vw, 360px); object-fit: cover; }
.headline { font-size: clamp(24px, 2.8vw, 40px); font-weight: 800; line-height: 1.1; }
.summary { max-width: 34em; margin-top: 16px; white-space: pre-line; }

/* Each project is a full-width block */
.project { display: grid; grid-template-columns: 3fr 2fr; align-items: end; gap: 20px var(--edge); padding: 72px var(--edge) 32px; background: #141414; color: #ffffff; }
.project:nth-of-type(3n + 2) { background: ${p.pale}; color: #141414; }
.project:nth-of-type(3n) { background: ${p.accent}; color: ${p.onAccent}; }
.project h2 { font-size: clamp(38px, 7vw, 112px); line-height: 0.88; letter-spacing: -0.04em; }
.project a:hover { text-decoration: underline; text-decoration-thickness: 0.08em; text-underline-offset: 0.08em; }
.project a::after { content: " \\2197"; font-weight: 400; }
.tech { margin-top: 10px; font-weight: 700; }
ul { padding-left: 1.1em; }

/* Work */
.work, .rest, .skills { padding: 72px var(--edge); }
.site .work > h2, .skills h2, .rest h2 { margin-bottom: 28px; font-size: 26px; letter-spacing: -0.02em; }
.work article { display: grid; grid-template-columns: 1fr 2fr; gap: 6px var(--edge); padding: 24px 0; border-top: 6px solid #141414; }
.dates { font-size: clamp(22px, 2.6vw, 38px); font-weight: 800; line-height: 1.05; font-stretch: 90%; }
h3 { font-size: 26px; font-weight: 800; line-height: 1.15; }
.work ul, .work p + p { margin-top: 12px; }

.skills { background: ${p.second}; color: ${p.onSecond}; }
.skills p { font-size: clamp(28px, 5vw, 76px); font-weight: 900; font-stretch: 100%; line-height: 0.98; letter-spacing: -0.035em; }
.skills span:nth-child(even) { opacity: 0.55; }
.rest { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 48px var(--edge); }
.rest h3 ~ h3 { margin-top: 20px; }

/* Contact */
footer { display: grid; gap: 4px; padding: 72px var(--edge); background: #141414; color: #ffffff; font-size: clamp(20px, 3.9vw, 62px); line-height: 1.08; letter-spacing: -0.035em; }
footer a:hover { color: ${p.light}; }

@media (max-width: 760px) {
  .under, .project, .work article { grid-template-columns: 1fr; }
  .project { padding-top: 48px; }
  .work, .rest, .skills, footer { padding-top: 48px; padding-bottom: 48px; }
}
`,
};
