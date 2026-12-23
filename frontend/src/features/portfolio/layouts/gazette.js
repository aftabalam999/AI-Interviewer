/** Gazette: the front page of a newspaper about one person. */

import { dateRange, hasText, joinText } from '../../../utils/resumeText.js';
import { block, description, el, escape, lineWidth, link, safeUrl } from '../html.js';

export default {
  fonts: 'Old+Standard+TT:ital,wght@0,400;0,700;1,400&family=Libre+Franklin:wght@500;800',

  body: (c) => block(
    el('header',
      `<h1>${escape(c.name)}</h1>`,
      el('p class="dateline"',
        `<span>${c.location || 'Portfolio'}</span>`,
        c.contacts[0] && link(c.contacts[0].href, c.contacts[0].text),
        c.contacts[1] && link(c.contacts[1].href, c.contacts[1].text),
      ),
    ),
    el('main',
      (c.headline || c.summary) && el('section class="lead"',
        c.photo && `<img src="${c.photo}" alt="${escape(c.name)}" referrerpolicy="no-referrer">`,
        el('div', c.headline && `<h2>${c.headline}</h2>`, c.summary && `<p class="story">${c.summary}</p>`),
      ),
      el('div class="columns"',
        (c.projects.length > 0 || c.sections.length > 0) && el('div class="articles"',
          c.projects.map((p) => el('article',
            `<h3>${escape(p.name)}</h3>`,
            hasText(p.tech) && `<p class="byline">Made with ${escape(p.tech)}</p>`,
            description(p.description),
            safeUrl(p.link) && `<p class="turn">${link(safeUrl(p.link), 'See the project')}</p>`,
          )),
          c.sections.map((s) => el('article', `<h3>${escape(s.title || 'Also')}</h3>`, description(s.content))),
        ),
        c.experience.length > 0 && el('section class="career"', '<h2>Career</h2>', c.experience.map((e) => el('article',
          `<h4>${escape(e.role || e.company)}</h4>`,
          `<p class="byline">${escape(joinText([e.role ? e.company : '', e.location, dateRange(e)], ', '))}</p>`,
          description(e.description),
        ))),
        el('aside',
          c.skills.length > 0 && el('section', '<h2>Skills</h2>', c.skills.map((g) => block(
            hasText(g.category) && `<h4>${escape(g.category)}</h4>`,
            el('ul class="index"', g.items.map((s) => `<li>${escape(s)}</li>`)),
          ))),
          c.education.length > 0 && el('section', '<h2>Education</h2>', c.education.map((e) => el('article',
            `<h4>${escape(e.degree || e.school)}</h4>`,
            `<p class="byline">${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</p>`,
            description(e.description),
          ))),
          c.contacts.length > 0 && el('section class="notice"', '<h2>Write to me</h2>', c.contacts.map((x) => `<p>${link(x.href, x.text)}</p>`)),
        ),
      ),
    ),
  ),

  css: (p, c) => `.site {
  padding: 26px clamp(18px, 3.4vw, 60px) 80px;
  background: #ededea;
  color: #1a1a1a;
  font: 400 18px/1.45 "Old Standard TT", "Times New Roman", serif;
}
.site a { text-decoration: underline; text-underline-offset: 3px; }
.site a:hover { color: ${p.ink}; }

/* Masthead */
header { text-align: center; }
h1 { font-size: ${Math.min(165 / lineWidth(c.name, 22), 13).toFixed(1)}vw; font-weight: 700; line-height: 1; letter-spacing: -0.02em; }
.dateline { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 24px; margin-top: 18px; padding: 7px 0; border-top: 1px solid; border-bottom: 4px double; font: 500 14px/1.5 "Libre Franklin", sans-serif; }

/* Top story */
.lead { display: grid; grid-template-columns: ${c.photo ? '2fr 3fr' : '1fr'}; gap: 28px; padding: 30px 0; border-bottom: 1px solid; }
.lead img { width: 100%; height: 100%; max-height: 460px; object-fit: cover; filter: grayscale(1) contrast(1.15); }
.lead h2 { font-size: clamp(38px, 6vw, 86px); font-weight: 400; line-height: 0.98; letter-spacing: -0.025em; }
.story { margin-top: 20px; ${c.summary.length > 320 ? 'columns: 17em auto; column-gap: 28px; font-size: 20px; text-align: justify; hyphens: auto;' : 'max-width: 32em; font-size: 24px;'} }
.story::first-letter { float: left; margin: 0.06em 0.08em 0 0; font-size: 3.5em; font-weight: 700; line-height: 0.76; color: ${p.ink}; }

/* Columns with rules between them */
.columns { display: grid; grid-template-columns: 5fr 4fr 3fr; }
.columns > * { padding: 26px 26px 0; border-left: 1px solid; }
.columns > :first-child { padding-left: 0; border-left: 0; }
.columns > :last-child { padding-right: 0; }
.site .columns h2 { margin-bottom: 16px; padding-bottom: 6px; border-bottom: 3px solid ${p.accent}; font: 800 19px/1.2 "Libre Franklin", sans-serif; }
article + article, aside section + section { margin-top: 24px; padding-top: 22px; border-top: 1px solid; }
h3 { font-size: clamp(27px, 2.7vw, 40px); font-weight: 700; line-height: 1.04; letter-spacing: -0.015em; }
h4 { font-size: 21px; font-weight: 700; line-height: 1.2; }
.byline { margin: 4px 0 8px; font-style: italic; color: #55534f; }
article ul:not(.index) { padding-left: 1.1em; }
.turn { margin-top: 8px; font-style: italic; }
.index { margin-bottom: 14px; padding: 0; list-style: none; }
.index li { border-bottom: 1px dotted #8a8781; }
.notice { padding: 18px; border: 2px solid; overflow-wrap: anywhere; }
aside section + .notice { margin-top: 28px; padding-top: 18px; border-top: 2px solid; }

@media (max-width: 980px) {
  .columns { grid-template-columns: 1fr 1fr; }
  .columns > aside { grid-column: 1 / -1; padding: 26px 0 0; border-left: 0; }
}
@media (max-width: 640px) {
  .dateline { justify-content: center; }
  .lead, .columns { grid-template-columns: 1fr; }
  .lead img { max-height: 340px; }
  .story { text-align: left; }
  .columns > * { padding: 26px 0 0; border-left: 0; }
  .columns > * + * { margin-top: 26px; border-top: 4px double; }
}
`,
};
