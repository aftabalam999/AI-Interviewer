import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { confetti, contours, discs, halftone, ribbon, spheres } from './artwork.js';
import { buildSite } from './buildSite.js';
import { palette } from './colors.js';
import { linkIcon, projectIcon, skillIcon } from './icons.js';
import { SITE_COLORS, THEMES, resolveTheme } from './themes.js';

const content = (changes) => ({
  fullName: 'Asha', headline: '', email: '', phone: '', location: '', summary: '',
  links: [], experience: [], education: [], projects: [], skills: [], sections: [], ...changes,
});
const build = (changes, options) => buildSite({ content: content(changes), theme: 'velvet', accentColor: '#4f46e5', ...options });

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
  assert.deepEqual(html.match(/<script[^>]*>/gi), ['<script src="script.js">']); // only our own
  assert.doesNotMatch(html, /<img src=x/i);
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
    for (const word of ['<script src="script.js"', 'ROLE', 'COMPANY', '2020', 'TASK', 'DEGREE', 'SCHOOL', 'PROJECT', 'TECH', 'ABOUT', 'SKILL', 'EXTRA', 'NOTE', 'x.com/p', 'mailto:a@x.com', 'tel:1']) {
      assert.ok(html.includes(word), `${id} shows ${word}`);
    }
  }
});

test('names get their own artwork, always the same one', () => {
  for (const draw of [
    (name) => ribbon(name, '#111111', '#ff0000'), (name) => contours(name, '#111111', '#ff0000'),
    (name) => spheres(name, ['#111111', '#ff0000']), (name) => halftone(name, '#111111'),
    (name) => discs(name, ['#111111', '#ff0000']), (name) => confetti(name, ['#111111', '#ff0000']),
  ]) {
    assert.equal(draw('Asha Verma'), draw('Asha Verma'));
    assert.notEqual(draw('Asha Verma'), draw('Ravi Kumar'));
    assert.doesNotMatch(draw(''), /NaN|undefined/);
  }
});

test('skills, projects and links get a fitting icon', () => {
  assert.equal(skillIcon('Node.js'), skillIcon('NodeJS'));
  assert.notEqual(skillIcon('React'), skillIcon('Python'));
  assert.equal(skillIcon('GST filing'), skillIcon('Budgeting'));
  for (const odd of ['constructor', '__proto__', '???']) assert.match(skillIcon(odd), /^<svg/);
  assert.match(projectIcon({ name: '', description: '', tech: '' }), /^<svg/);
  assert.notEqual(linkIcon('https://github.com/a'), linkIcon('https://example.com'));
  assert.equal(linkIcon('https://notlinkedin.com'), linkIcon('https://example.com'));
});

test('a name is read as a whole, and joined scripts are not split into letters', () => {
  assert.match(build({ fullName: 'Asha Verma' }).html, /<h1[^>]*aria-label="Asha Verma"/);
  assert.match(build({ fullName: 'आशा वर्मा' }).html, />आशा<\/i>/);
});

test('the script of the website stands on its own', () => {
  const code = fs.readFileSync(new URL('./motion.js', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /^import /m);
  assert.equal(code.match(/^export /gm).length, 1);
  assert.match(code, /^export function startMotion/m);
});

test('every template is known to the backend, has a picture, and offers its colour', () => {
  const backend = createRequire(import.meta.url)('../../../../backend/src/services/portfolioLook.service.js');
  assert.deepEqual(Object.fromEntries(THEMES.map((t) => [t.id, t.color])), backend.THEMES);
  for (const { id, color } of THEMES) {
    assert.ok(fs.existsSync(new URL(`../../../public/templates/${id}.webp`, import.meta.url)), id);
    assert.ok(SITE_COLORS.includes(color), color);
  }
});

test('nested lists never leave commas in the page', () => {
  const experience = ['A', 'B'].map((role) => ({ role, company: '', location: '', startDate: '', endDate: '', description: '' }));
  for (const { id } of THEMES) assert.doesNotMatch(build({ experience }, { theme: id }).body, />\s*,\s*</, id);
});

test('themes saved by older versions still open', () => {
  assert.equal(resolveTheme('developer'), 'nova');
  assert.equal(resolveTheme('manual'), 'nova');
  assert.equal(resolveTheme('something else'), 'velvet');
});

test('text on the accent colour stays readable', () => {
  assert.equal(palette('#4f46e5').onAccent, '#ffffff');
  assert.equal(palette('#facc15').onAccent, '#101010');
});
