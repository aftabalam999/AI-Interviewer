/** parts.js — pieces of HTML that several layouts share. */

import { dateRange, hasText, joinText, splitList } from '../../utils/resumeText.js';
import { block, description, el, escape, link, reveal, safeUrl } from './html.js';
import { icon, skillIcon } from './icons.js';

export const contactLinks = (c) => c.contacts.map((x) => link(x.href, `${x.icon}<span>${x.text}</span>`));

export const headlineAndPlace = (c) => [c.headline, c.location].filter(Boolean).join(', ');

/** Skills as a list of icons with names. */
export const skillList = (items, category, className = 'chips') =>
  el(`ul class="${className}"`, items.map((s) => `<li>${skillIcon(s, category)} <span>${escape(s)}</span></li>`));

/** The tools of a project, or nothing. */
export const techList = (project) => hasText(project.tech) && skillList(splitList(project.tech));

/** The name of a project, linked when it has an address. */
export const projectTitle = (project, tag = 'h3') => {
  const name = escape(project.name || 'Project');
  const href = safeUrl(project.link);
  return `<${tag}>${href ? link(href, `${name} ${icon('arrowUpRight')}`) : name}</${tag}>`;
};

export const job = (e) => ({
  title: escape(e.role || e.company),
  place: escape(joinText([e.role ? e.company : '', e.location], ', ')),
  when: escape(dateRange(e)),
  text: description(e.description),
});

export const school = (e) => block(
  `<h3>${escape(e.degree || e.school)}</h3>`,
  `<p>${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</p>`,
  description(e.description),
);

/** Education and the resume's own sections, each as one box. */
export const extras = (c, className) => [
  ...c.education.map((e) => [icon('graduationCap'), school(e)]),
  ...c.sections.map((s) => [icon('award'), block(`<h3>${escape(s.title || 'More')}</h3>`, description(s.content))]),
].map(([symbol, content], i) => el(`div class="${className}" ${reveal(i % 3)}`, symbol, content));
