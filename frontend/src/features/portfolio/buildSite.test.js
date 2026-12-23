import assert from 'node:assert/strict';
import { test } from 'node:test';
import { artwork } from './artwork.js';
import { buildSite } from './buildSite.js';
import { palette } from './colors.js';
import { THEMES, resolveTheme } from './themes.js';

const content = (changes) => ({
  fullName: 'Asha', headline: '', email: '', phone: '', location: '', summary: '',
  links: [], experience: [], education: [], projects: [], skills: [], sections: [], ...changes,
});
const build = (changes, options) => buildSite({ content: content(changes), theme: 'swiss', accentColor: '#4f46e5', ...options });

for (const theme of THEMES.map((t) => t.id)) test(`text typed by the user can never become HTML (${theme})`, () => {
  const evil = '"><img src=x onerror=alert(1)><script>alert(1)</script>';
  const { html } = build({
    fullName: evil, headline: evil, email: evil, phone: evil, location: evil, summary: evil,
    links: [{ label: evil, url: `https://x.com/${evil}` }],
    experience: [{ role: evil, company: evil, location: evil, startDate: evil, endDate: evil, description: `${evil}\n${evil}` }],
    education: [{ degree: evil, school: evil, location: evil, startDate: evil, endDate: evil, description: evil }],
    projects: [{ name: evil, tech: evil, link: evil, description: evil }],
    skills: [{ category: evil, items: evil }],
    sections: [{ title: evil, content: evil }],
  }, { theme, photo: `https://x.com/${evil}` });
  assert.doesNotMatch(html, /<script|<img src=x/i);
  assert.equal((html.match(/<img/g) || []).length, 1); // only the profile photo
  const withoutAttributeValues = html.replace(/"[^"]*"/g, '""');
  assert.doesNotMatch(withoutAttributeValues, /<[^>]*\sonerror/);
});

test('only web links are kept', () => {
  const { html } = build({
    links: [{ label: 'bad', url: 'javascript:alert(1)' }, { label: 'good', url: 'linkedin.com/in/asha' }],
    projects: [{ name: 'P', tech: '', link: 'data:text/html,x', description: '' }],
  }, { photo: 'javascript:alert(1)' });
  assert.doesNotMatch(html, /javascript:|data:/);
  assert.match(html, /href="https:\/\/linkedin\.com\/in\/asha"/);
});

test('a broken colour cannot add CSS', () => {
  assert.doesNotMatch(build({}, { accentColor: 'red;} body{display:none' }).css, /display:none/);
});

test('every layout works with a nearly empty resume and with a full one', () => {
  const full = content({
    headline: 'Engineer', email: 'a@x.com', phone: '1', location: 'Pune', summary: 'Hello',
    links: [{ label: 'Site', url: 'x.com' }],
    experience: [{ role: 'ROLE', company: 'COMPANY', location: '', startDate: '2020', endDate: '', description: 'TASK' }],
    education: [{ degree: 'DEGREE', school: 'SCHOOL', location: '', startDate: '', endDate: '', description: '' }],
    projects: [{ name: 'PROJECT', tech: 'TECH', link: 'x.com/p', description: 'ABOUT' }],
    skills: [{ category: 'GROUP', items: 'SKILL' }],
    sections: [{ title: 'EXTRA', content: 'NOTE' }],
  });
  for (const { id } of THEMES) {
    const empty = build({}, { theme: id });
    assert.doesNotMatch(empty.html, /undefined|null|NaN|\[object/, id);
    assert.doesNotMatch(empty.css, /undefined|null|NaN|\[object/, id);
    const { html } = buildSite({ content: full, theme: id, accentColor: '#1f4fd8' });
    for (const word of ['ROLE', 'COMPANY', '2020', 'TASK', 'DEGREE', 'SCHOOL', 'PROJECT', 'TECH', 'ABOUT', 'SKILL', 'EXTRA', 'NOTE', 'x.com/p', 'mailto:a@x.com', 'tel:1']) {
      assert.ok(html.includes(word), `${id} shows ${word}`);
    }
  }
});

test('names get their own artwork, always the same one', () => {
  const art = (name) => artwork(name, ['#111111', '#eeeeee', '#ff0000'], 4, 4, 'art');
  assert.equal(art('Asha Verma'), art('Asha Verma'));
  assert.notEqual(art('Asha Verma'), art('Ravi Kumar'));
});

test('themes saved by older versions still open', () => {
  assert.equal(resolveTheme('developer'), 'manual');
  assert.equal(resolveTheme('something else'), 'swiss');
});

test('text on the accent colour stays readable', () => {
  assert.equal(palette('#4f46e5').onAccent, '#ffffff');
  assert.equal(palette('#facc15').onAccent, '#141414');
});
