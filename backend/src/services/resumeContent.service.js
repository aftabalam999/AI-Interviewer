/**
 * services/resumeContent.service.js — the shape of a resume in the builder.
 *
 * Every value is a string. Multi-line fields hold one bullet point per line.
 * Content comes from the browser and from the AI importer, so it is always
 * rebuilt field by field: unknown keys are dropped and sizes are limited.
 */

const LINE = 300;
const TEXT = 6000;

const SHAPE = {
  experience: { max: 30, fields: { role: LINE, company: LINE, location: LINE, startDate: 50, endDate: 50, description: TEXT } },
  education:  { max: 15, fields: { degree: LINE, school: LINE, location: LINE, startDate: 50, endDate: 50, description: TEXT } },
  projects:   { max: 30, fields: { name: LINE, tech: LINE, link: LINE, description: TEXT } },
  skills:     { max: 20, fields: { category: LINE, items: 2000 } },
  sections:   { max: 15, fields: { title: LINE, content: TEXT } },
  links:      { max: 8,  fields: { label: 100, url: LINE } },
};

const BASICS = { fullName: 100, headline: LINE, email: 200, phone: 50, location: LINE, summary: TEXT };

// The importer may return a list where the builder keeps text
const toText = (value, max) => {
  const text = Array.isArray(value)
    ? value.filter((v) => ['string', 'number'].includes(typeof v)).join('\n')
    : value;
  if (typeof text !== 'string' && typeof text !== 'number') return '';
  return String(text).trim().slice(0, max);
};

const cleanContent = (input) => {
  const source = input && typeof input === 'object' ? input : {};
  const content = {};

  for (const [key, max] of Object.entries(BASICS)) content[key] = toText(source[key], max);

  for (const [key, { max, fields }] of Object.entries(SHAPE)) {
    content[key] = (Array.isArray(source[key]) ? source[key] : [])
      .slice(0, max)
      .map((item) => Object.fromEntries(
        Object.entries(fields).map(([field, limit]) => {
          const value = item?.[field];
          // Skills are written on one line
          return [field, toText(field === 'items' && Array.isArray(value) ? value.join(', ') : value, limit)];
        })
      ));
  }

  return content;
};

const isEmptyContent = (content) =>
  !Object.values(content).some((value) => (Array.isArray(value)
    ? value.some((item) => Object.values(item).some(Boolean))
    : value));

module.exports = { cleanContent, isEmptyContent };
