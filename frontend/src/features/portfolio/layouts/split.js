/** Split: a coloured panel that stays in place, next to a page that reads like a letter. */

import { dateRange, hasText, joinText } from '../../../utils/resumeText.js';
import { block, description, el, escape, link, safeUrl, wordWidth } from '../html.js';

const entry = (title, detail, dates, text) => el('article',
  el('div class="line"', `<h3>${escape(title)}</h3>`, hasText(dates) && `<span>${escape(dates)}</span>`),
  hasText(detail) && `<p class="detail">${escape(detail)}</p>`,
  description(text),
);

export default {
  fonts: 'Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Hanken+Grotesk:wght@400;600',

  body: (c) => block(
    el('header',
      c.photo
        ? `<img src="${c.photo}" alt="${escape(c.name)}" referrerpolicy="no-referrer">`
        : `<div class="letter" aria-hidden="true">${escape([...c.name][0])}</div>`,
      el('div class="who"',
        `<h1>${escape(c.name)}</h1>`,
        c.headline && `<p class="headline">${c.headline}</p>`,
        el('p class="contacts"', c.location && `<span>${c.location}</span>`, c.contacts.map((x) => link(x.href, x.text))),
      ),
    ),
    el('main',
      c.summary && `<p class="opening">${c.summary}</p>`,
      c.experience.length > 0 && el('section', '<h2>Where I have worked</h2>',
        c.experience.map((e) => entry(e.role || e.company, joinText([e.role ? e.company : '', e.location], ', '), dateRange(e), e.description))),
      c.projects.length > 0 && el('section', '<h2>Things I have made</h2>',
        c.projects.map((p) => block(entry(p.name, p.tech, '', p.description),
          safeUrl(p.link) && `<p class="visit">${link(safeUrl(p.link), `Visit ${escape(p.name || 'project')}`)}</p>`))),
      c.skills.length > 0 && el('section', '<h2>What I work with</h2>',
        el('dl', c.skills.map((g) => block(`<dt>${escape(g.category || 'Skills')}</dt>`, `<dd>${escape(g.items.join(', '))}</dd>`)))),
      c.education.length > 0 && el('section', '<h2>Education</h2>',
        c.education.map((e) => entry(e.degree || e.school, joinText([e.degree ? e.school : '', e.location], ', '), dateRange(e), e.description))),
      c.sections.map((s) => el('section', `<h2>${escape(s.title || 'More')}</h2>`, description(s.content))),
    ),
  ),

  css: (p, c) => `.site {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  background: #ffffff;
  color: #23211f;
  font: 400 20px/1.6 "Newsreader", Georgia, serif;
}

/* The panel on the left */
header { position: sticky; top: 0; display: flex; flex-direction: column; justify-content: flex-end; height: 100vh; overflow: hidden; background: ${p.accent}; color: ${p.onAccent}; }
header img { flex: 1; min-height: 0; width: 100%; object-fit: cover; }
.letter { position: absolute; top: -0.24em; left: -0.06em; font-size: min(74vh, 58vw); font-style: italic; line-height: 1; opacity: 0.2; }
.who { position: relative; padding: 32px clamp(24px, 3.4vw, 56px) 40px; }
h1 { font-size: min(clamp(44px, 5.4vw, 88px), ${(60 / wordWidth(c.name)).toFixed(1)}vw); font-weight: 400; line-height: 0.98; letter-spacing: -0.025em; }
.headline { margin-top: 12px; font-size: 24px; font-style: italic; line-height: 1.3; }
.contacts { display: flex; flex-wrap: wrap; gap: 4px 20px; margin-top: 28px; font: 400 16px/1.5 "Hanken Grotesk", sans-serif; }
.contacts a { text-decoration: underline; text-underline-offset: 3px; }
.contacts a:hover { text-decoration-thickness: 3px; }

/* The letter on the right */
main { max-width: 760px; padding: clamp(40px, 11vh, 120px) clamp(24px, 5vw, 88px) 120px; }
.opening { font-size: clamp(25px, 2.3vw, 33px); line-height: 1.4; white-space: pre-line; }
section { margin-top: 84px; }
h2 { margin-bottom: 26px; font-size: 32px; font-style: italic; font-weight: 400; line-height: 1.2; color: ${p.ink}; }
article { margin-top: 34px; }
.line { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 24px; }
.line span { font: 400 16px "Hanken Grotesk", sans-serif; color: #6e6a66; }
h3 { font-size: 23px; font-weight: 500; line-height: 1.35; }
.detail { color: #6e6a66; }
article ul { margin-top: 10px; padding-left: 1.1em; }
article > p:last-child:not(.detail) { margin-top: 6px; }
.visit { margin-top: 6px; }
.visit a { color: ${p.ink}; text-decoration: underline; text-underline-offset: 4px; }
dl { display: grid; grid-template-columns: minmax(110px, 1fr) 3fr; gap: 12px 28px; }
dt { font-style: italic; color: #6e6a66; }
dd { margin: 0; }

@media (max-width: 860px) {
  .site { display: block; font-size: 19px; }
  header { position: relative; height: auto; min-height: 78vh; }
  header img { height: 46vh; flex: none; }
  .letter { font-size: 92vw; }
  h1 { font-size: min(64px, ${(146 / wordWidth(c.name)).toFixed(1)}vw); }
  main { padding-bottom: 80px; }
  section { margin-top: 64px; }
  dl { grid-template-columns: 1fr; gap: 0; }
  dd { margin-bottom: 16px; }
}
`,
};
