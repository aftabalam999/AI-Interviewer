/**
 * utils/resumeText.js — helpers to display resume content, used by the PDF
 * templates and the portfolio websites.
 */

export const hasText = (...values) => values.some((v) => v?.trim());

export const joinText = (values, separator) => values.filter((v) => v?.trim()).join(separator);

/** One entry per line, without bullet characters. */
export const toLines = (text) =>
  (text || '').split('\n').map((l) => l.replace(/^\s*[•●▪◦*–-]\s+/, '').trim()).filter(Boolean);

/** A safe web address, or null. Blocks javascript: and other schemes. */
export const toUrl = (value) => {
  const url = (value || '').trim();
  if (/^https?:\/\//i.test(url)) return url;
  return /^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(url) ? `https://${url}` : null;
};

export const dateRange = (item) => joinText([item.startDate, item.endDate], ' – ');

/** "React, AWS (EC2, S3)" → ["React", "AWS (EC2, S3)"] */
export const splitList = (text) =>
  (text || '').split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean);
