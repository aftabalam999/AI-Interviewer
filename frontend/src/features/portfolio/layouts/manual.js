/** Manual: the portfolio as a Unix manual page. */

import { dateRange, hasText, joinText } from '../../../utils/resumeText.js';
import { block, description, el, escape, link, safeUrl } from '../html.js';

const section = (title, ...body) => el('section', `<h2>${title}</h2>`, ...body);

export default {
  fonts: 'IBM+Plex+Mono:ital,wght@0,400;0,600;1,400',

  body: (c) => {
    const command = escape(c.name.toLowerCase().replace(/\s+/g, '-'));
    const page = `${command.toUpperCase()}(1)`;
    return block(
      el('header', `<span>${page}</span>`, '<span class="middle">Portfolio Manual</span>', `<span>${page}</span>`),
      el('main',
        section('Name',
          c.photo && `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`,
          `<h1><b>${escape(c.name)}</b>${c.headline ? ` &mdash; ${c.headline}` : ''}</h1>`,
          c.location && `<p>${c.location}</p>`,
        ),
        c.contacts.length > 0 && section('Synopsis', c.contacts.map((x) => {
          const option = x.href.startsWith('mailto:') ? 'mail' : x.href.startsWith('tel:') ? 'call' : 'open';
          return `<p class="command"><b>${command}</b> --${option} ${link(x.href, x.text)}</p>`;
        })),
        c.summary && section('Description', `<p class="text">${c.summary}</p>`),
        c.skills.length > 0 && section('Options', el('dl', c.skills.map((g) => block(
          `<dt>--${escape((g.category || 'skills').toLowerCase().replace(/[\s/]+/g, '-'))}</dt>`,
          `<dd>${escape(g.items.join(', '))}</dd>`,
        )))),
        c.projects.length > 0 && section('Projects', c.projects.map((p) => el('article',
          `<h3>${escape(p.name)}</h3>`,
          el('div',
            description(p.description),
            hasText(p.tech) && `<p>Built with <i>${escape(p.tech)}</i>.</p>`,
            safeUrl(p.link) && `<p>${link(safeUrl(p.link), escape(p.link.replace(/^https?:\/\//, '')))}</p>`,
          ),
        ))),
        c.experience.length > 0 && section('History', c.experience.map((e) => el('article',
          `<h3>${escape(e.role || e.company)}</h3>`,
          el('div',
            hasText(e.company, e.location, dateRange(e)) && `<p><i>${escape(joinText([e.role ? e.company : '', e.location, dateRange(e)], ', '))}</i></p>`,
            description(e.description),
          ),
        ))),
        c.education.length > 0 && section('Education', c.education.map((e) => el('article',
          `<h3>${escape(e.degree || e.school)}</h3>`,
          el('div', `<p><i>${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</i></p>`, description(e.description)),
        ))),
        c.sections.map((s) => section(escape(s.title || 'Notes'), description(s.content))),
      ),
      el('footer', '<span>(END)</span>', `<span>${page}</span>`),
    );
  },

  css: (p) => `.site {
  padding: 28px clamp(18px, 4vw, 48px) 72px;
  background: #e9edf0;
  color: #1d262d;
  font: 400 16px/1.65 "IBM Plex Mono", Menlo, Consolas, monospace;
}
header, main, footer { max-width: 92ch; margin: 0 auto; }
header, footer { display: flex; justify-content: space-between; gap: 2ch; }
footer { margin-top: 56px; }
footer span:first-child { padding: 0 1ch; background: #1d262d; color: #e9edf0; }

/* Titles start at the edge, everything else is indented like in "man" */
section { margin-top: 34px; }
h2 { font-size: 16px; font-weight: 600; line-height: 1.65; text-transform: uppercase; color: ${p.ink}; }
section > :not(h2) { margin-left: 7ch; }
h1 { font-size: 16px; font-weight: 400; line-height: 1.65; }
h1 b { font-weight: 600; background: ${p.accent}; color: ${p.onAccent}; padding: 0.1em 0.6ch; }
b { font-weight: 600; }
img { display: block; width: 148px; aspect-ratio: 1; margin: 10px 0 18px 7ch; object-fit: cover; filter: grayscale(1) contrast(1.15); }
.text { max-width: 72ch; white-space: pre-line; }
.command { padding-left: 2ch; text-indent: -2ch; }
.site a { color: ${p.ink}; text-decoration: underline; text-underline-offset: 3px; }
.site a:hover { background: ${p.ink}; color: #ffffff; }

h3 { font-size: 16px; font-weight: 600; line-height: 1.65; }
article + article { margin-top: 20px; }
article > div { max-width: 72ch; margin-left: 7ch; }
ul { padding: 0; list-style: none; }
li { padding-left: 2ch; text-indent: -2ch; }
li::before { content: "- "; }
dl { margin: 0; }
dt { font-weight: 600; }
dd { max-width: 72ch; margin: 0 0 12px 7ch; }

@media (max-width: 640px) {
  .site { font-size: 14px; }
  h1, h2, h3 { font-size: 14px; }
  .middle, header span:last-child { display: none; }
  section > :not(h2) { margin-left: 2ch; }
  article > div, dd, img { margin-left: 2ch; }
}
`,
};
