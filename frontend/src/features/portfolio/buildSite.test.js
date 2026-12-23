import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSite } from './buildSite.js';

const content = (changes) => ({
  fullName: 'Asha', headline: '', email: '', phone: '', location: '', summary: '',
  links: [], experience: [], education: [], projects: [], skills: [], sections: [], ...changes,
});
const build = (changes, options) => buildSite({ content: content(changes), theme: 'minimal', accentColor: '#4f46e5', ...options });

test('text typed by the user can never become HTML', () => {
  const evil = '"><img src=x onerror=alert(1)><script>alert(1)</script>';
  const { html } = build({
    fullName: evil, headline: evil, email: evil, phone: evil, location: evil, summary: evil,
    links: [{ label: evil, url: `https://x.com/${evil}` }],
    experience: [{ role: evil, company: evil, location: evil, startDate: evil, endDate: evil, description: `${evil}\n${evil}` }],
    education: [{ degree: evil, school: evil, location: evil, startDate: evil, endDate: evil, description: evil }],
    projects: [{ name: evil, tech: evil, link: evil, description: evil }],
    skills: [{ category: evil, items: evil }],
    sections: [{ title: evil, content: evil }],
  }, { photo: `https://x.com/${evil}` });
  assert.doesNotMatch(html, /<script|<img src=x/i);
  assert.equal(html.match(/<img/g).length, 1); // only the profile photo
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

test('empty sections are left out', () => {
  const { html } = build({ skills: [{ category: 'Empty', items: ' ' }] });
  assert.doesNotMatch(html, /<section/);
});
