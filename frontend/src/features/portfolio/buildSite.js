/**
 * buildSite — turns resume content into a complete website: index.html and
 * style.css. The preview, the public page and the download all use its output,
 * so visitors see exactly the code the owner can copy.
 *
 * Everything the user typed goes through escape() or safeUrl(): the result is
 * inserted into our own pages as HTML.
 */

import { dateRange, hasText, joinText, toLines, toUrl } from '../../utils/resumeText.js';
import { baseCss, themeCss } from './siteCss.js';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = (value) => String(value ?? '').trim().replace(/[&<>"']/g, (c) => ENTITIES[c]);

const safeUrl = (value) => {
  const url = toUrl(value);
  return url && escape(url);
};

const indent = (html, spaces) => html.split('\n').map((l) => (l ? ' '.repeat(spaces) + l : l)).join('\n');
const block = (...lines) => lines.filter(Boolean).join('\n');

const link = (href, text, className) =>
  `<a${className ? ` class="${className}"` : ''} href="${href}" target="_blank" rel="noopener noreferrer nofollow">${text}</a>`;

const description = (text) => {
  const items = toLines(text);
  if (!items.length) return '';
  if (items.length === 1) return `<p>${escape(items[0])}</p>`;
  return block('<ul>', ...items.map((item) => `  <li>${escape(item)}</li>`), '</ul>');
};

const section = (title, id, body) => block(
  `<section${id ? ` id="${id}"` : ''}>`,
  `  <h2>${escape(title)}</h2>`,
  indent(body, 2),
  '</section>',
);

const card = (...lines) => block('<article class="card">', indent(block(...lines), 2), '</article>');

const buildHeader = (content, photo) => {
  const contacts = [
    hasText(content.location) && `<span>${escape(content.location)}</span>`,
    hasText(content.email) && `<a href="mailto:${escape(content.email)}">${escape(content.email)}</a>`,
    hasText(content.phone) && `<a href="tel:${content.phone.replace(/[^\d+]/g, '')}">${escape(content.phone)}</a>`,
    ...content.links.filter((l) => safeUrl(l.url)).map((l) => link(safeUrl(l.url), escape(l.label || l.url))),
  ].filter(Boolean);

  return block(
    '<header>',
    '  <div class="container intro">',
    safeUrl(photo) && `    <img class="photo" src="${safeUrl(photo)}" alt="${escape(content.fullName)}" referrerpolicy="no-referrer">`,
    '    <div>',
    `      <h1>${escape(content.fullName) || 'Your Name'}</h1>`,
    hasText(content.headline) && `      <p class="headline">${escape(content.headline)}</p>`,
    hasText(content.summary) && `      <p class="summary">${escape(content.summary)}</p>`,
    contacts.length > 0 && block('      <p class="contacts">', ...contacts.map((c) => `        ${c}`), '      </p>'),
    '    </div>',
    '  </div>',
    '</header>',
  );
};

const buildSections = (content) => {
  const skills = content.skills.filter((g) => hasText(g.items));
  const projects = content.projects.filter((p) => hasText(p.name, p.description));
  const experience = content.experience.filter((e) => hasText(e.role, e.company, e.description));
  const education = content.education.filter((e) => hasText(e.degree, e.school));

  return [
    skills.length > 0 && section('Skills', 'skills', block(...skills.map((group) => block(
      hasText(group.category) && `<h3 class="group">${escape(group.category)}</h3>`,
      '<ul class="tags">',
      ...group.items.split(',').filter((x) => x.trim()).map((skill) => `  <li>${escape(skill)}</li>`),
      '</ul>',
    )))),

    projects.length > 0 && section('Projects', 'projects', block(
      '<div class="grid">',
      ...projects.map((p) => indent(card(
        hasText(p.name) && `<h3>${escape(p.name)}</h3>`,
        hasText(p.tech) && `<p class="accent">${escape(p.tech)}</p>`,
        description(p.description),
        safeUrl(p.link) && link(safeUrl(p.link), 'View project', 'accent'),
      ), 2)),
      '</div>',
    )),

    experience.length > 0 && section('Experience', 'experience', block(
      '<div class="timeline">',
      ...experience.map((e) => indent(block(
        '<article class="job">',
        `  <h3>${escape(e.role || e.company)}</h3>`,
        hasText(dateRange(e)) && `  <p class="dates">${escape(dateRange(e))}</p>`,
        hasText(e.role && e.company, e.location) && `  <p class="muted">${escape(joinText([e.role ? e.company : '', e.location], ', '))}</p>`,
        indent(description(e.description), 2),
        '</article>',
      ), 2)),
      '</div>',
    )),

    education.length > 0 && section('Education', 'education', block(
      '<div class="grid">',
      ...education.map((e) => indent(card(
        `<h3>${escape(e.degree || e.school)}</h3>`,
        hasText(e.degree && e.school, e.location) && `<p class="muted">${escape(joinText([e.degree ? e.school : '', e.location], ', '))}</p>`,
        hasText(dateRange(e)) && `<p class="muted">${escape(dateRange(e))}</p>`,
        description(e.description),
      ), 2)),
      '</div>',
    )),

    ...content.sections.filter((s) => hasText(s.content))
      .map((s) => section(s.title || 'More', '', description(s.content))),
  ].filter(Boolean);
};

/**
 * @returns {{ body: string, css: string, html: string }} `html` is the complete
 *   index.html, which loads style.css; `body` is the part inside <body>.
 */
export const buildSite = ({ content, theme, accentColor, photo }) => {
  const name = escape(content.fullName) || 'Portfolio';

  const body = block(
    '<div class="site">',
    indent(buildHeader(content, photo), 2),
    '',
    '  <main class="container">',
    indent(buildSections(content).join('\n\n'), 4),
    '  </main>',
    '',
    '  <footer>',
    `    <p class="container muted">© ${name}</p>`,
    '  </footer>',
    '</div>',
  );

  const summary = joinText([content.headline, content.summary], ' – ').replace(/\s+/g, ' ').slice(0, 160);
  const html = block(
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${name}${hasText(content.headline) ? ` – ${escape(content.headline)}` : ''}</title>`,
    summary && `  <meta name="description" content="${escape(summary)}">`,
    '  <link rel="stylesheet" href="style.css">',
    '</head>',
    '<body>',
    indent(body, 2),
    '</body>',
    '</html>',
    '',
  ).trimEnd().concat('\n');

  return { body, html, css: `${baseCss(accentColor)}\n${themeCss(theme)}` };
};
