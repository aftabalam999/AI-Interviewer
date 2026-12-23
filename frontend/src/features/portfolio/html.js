/**
 * html.js — helpers to write a website's HTML.
 *
 * Everything the user typed must go through escape() or safeUrl(): the result is
 * inserted into our own pages as HTML.
 */

import { linkIcon } from './icons.js';
import { hasText, splitList, toLines, toUrl } from '../../utils/resumeText.js';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = (value) => String(value ?? '').trim().replace(/[&<>"']/g, (c) => ENTITIES[c]);

export const safeUrl = (value) => {
  const url = toUrl(value);
  return url && escape(url);
};

/** Joins lines, also from nested lists, and drops the ones that are empty or false. */
export const block = (...lines) => lines.flat(Infinity).filter(Boolean).join('\n');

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
  ].filter(Boolean).map((x) => ({ ...x, icon: linkIcon(x.href) }));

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
const textWidth = (text) => [...text].reduce((sum, char) => {
  if (/[iljtfI.,'\s-]/.test(char)) return sum + 0.55;
  if (char === 'r') return sum + 0.7;
  if (/[mwMW]/.test(char)) return sum + 1.4;
  return sum + (/[A-Z]/.test(char) ? 1.15 : 0.95);
}, 0);

/** The width of the longest word, which cannot wrap. */
export const wordWidth = (name) => Math.max(5, ...name.split(/\s+/).map(textWidth));

/**
 * A font size in vw that lets the name fill the page. Short names stay on one
 * line; long ones wrap, and then the longest word sets the size.
 */
export const fitName = (name, room, oneLine = 14) => {
  const width = textWidth(name);
  return (room / (width <= oneLine ? Math.max(7, width) : Math.max(oneLine * 0.6, wordWidth(name)))).toFixed(1);
};

/**
 * The name, ready to appear letter by letter. Screen readers get it whole, and
 * scripts whose letters join, such as Hindi or Arabic, move word by word.
 */
export const nameTitle = (name) => {
  let i = 0;
  const latin = /^[\u0020-\u024f\u2019]*$/.test(name);
  const words = name.split(/\s+/).map((word) => {
    // Letters that move on their own lose the font's spacing for pairs such as "Ve"
    const parts = (latin ? [...word] : [word]).map((x, at) =>
      `<i${/^[FPTVWY][a-z.]$/.test(word.slice(at - 1, at + 1)) && at ? ' class="close"' : ''} style="--i:${i++}">${escape(x)}</i>`);
    return `<span>${parts.join('')}</span>`;
  });
  return `<h1 data-reveal="letters" aria-label="${escape(name)}"><span aria-hidden="true">${words.join(' ')}</span></h1>`;
};

/** A text whose words light up one after another while it is read. */
export const readingText = (text, className) => {
  const words = text.split(/\s+/).filter(Boolean);
  return `<p class="${className} reading" data-scroll="read" style="--n:${words.length}">${words.map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</p>`;
};

/**
 * Whether the projects are short enough to be held on the screen while they
 * move. Longer ones would be cut off, so they scroll by normally.
 */
export const fitsScreen = (projects) => projects.every(({ description: text = '' }) => text.length <= 320 && toLines(text).length <= 5);

/** The delay of an item in a group that appears one by one. */
export const reveal = (i = 0) => `data-reveal style="--i:${i}"`;
