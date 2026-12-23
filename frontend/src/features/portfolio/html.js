/**
 * html.js — helpers to write a website's HTML.
 *
 * Everything the user typed must go through escape() or safeUrl(): the result is
 * inserted into our own pages as HTML.
 */

import { hasText, splitList, toLines, toUrl } from '../../utils/resumeText.js';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = (value) => String(value ?? '').trim().replace(/[&<>"']/g, (c) => ENTITIES[c]);

export const safeUrl = (value) => {
  const url = toUrl(value);
  return url && escape(url);
};

/** Joins lines and drops the ones that are empty or false. */
export const block = (...lines) => lines.flat().filter(Boolean).join('\n');

const indent = (html) => html.split('\n').map((l) => (l ? `  ${l}` : l)).join('\n');

/** An element with its content on indented lines: el('ul class="list"', …). */
export const el = (tag, ...children) => block(`<${tag}>`, indent(block(...children)), `</${tag.split(' ')[0]}>`);

export const link = (href, text, className) =>
  `<a${className ? ` class="${className}"` : ''} href="${href}"${/^http/.test(href) ? ' target="_blank" rel="noopener noreferrer nofollow"' : ''}>${text}</a>`;

/** Text with one line as a paragraph, and several as a list. */
export const description = (text) => {
  const items = toLines(text);
  if (items.length < 2) return items.length ? `<p>${escape(items[0])}</p>` : '';
  return el('ul', items.map((item) => `<li>${escape(item)}</li>`));
};

/** Leaves out everything empty once, so the layouts can simply loop. */
export const prepare = (content, photo) => {
  const links = content.links.filter((l) => safeUrl(l.url))
    .map((l) => ({ href: safeUrl(l.url), text: escape(l.label || l.url) }));
  const contacts = [
    hasText(content.email) && { href: `mailto:${escape(content.email)}`, text: escape(content.email) },
    hasText(content.phone) && { href: `tel:${content.phone.replace(/[^\d+]/g, '')}`, text: escape(content.phone) },
    ...links,
  ].filter(Boolean);

  return {
    name: content.fullName?.trim() || 'Your Name',
    headline: escape(content.headline),
    location: escape(content.location),
    summary: escape(content.summary),
    email: escape(content.email),
    photo: photo ? safeUrl(photo) : null,
    contacts,
    skills: content.skills.map((g) => ({ category: g.category, items: splitList(g.items) })).filter((g) => g.items.length),
    projects: content.projects.filter((p) => hasText(p.name, p.description)),
    experience: content.experience.filter((e) => hasText(e.role, e.company, e.description)),
    education: content.education.filter((e) => hasText(e.degree, e.school)),
    sections: content.sections.filter((s) => hasText(s.content)),
  };
};

/**
 * A rough width of a text, in average letters. Large headings use it to pick a
 * size that fills the line whether the name is "Li Wu" or "Maximilian Weber".
 */
export const textWidth = (text) => [...text].reduce((sum, char) => {
  if (/[iljtfI.,'\s-]/.test(char)) return sum + 0.55;
  if (char === 'r') return sum + 0.7;
  if (/[mwMW]/.test(char)) return sum + 1.4;
  return sum + (/[A-Z]/.test(char) ? 1.15 : 0.95);
}, 0);

/** The width of the longest word, which cannot wrap. */
export const wordWidth = (name) => Math.max(...name.split(/\s+/).map(textWidth));

/** The width that has to fit on one line; long names may wrap between words. */
export const lineWidth = (name, max) => {
  const width = textWidth(name);
  return width <= max ? width : Math.max(max * 0.7, wordWidth(name));
};
