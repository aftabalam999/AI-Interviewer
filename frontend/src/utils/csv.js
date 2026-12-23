/**
 * utils/csv.js — build and download a CSV file.
 */

// Quotes are escaped, and values starting with = + - @ are prefixed so that a
// user-supplied name cannot run as a formula when the file is opened in Excel.
const toCell = (value) => {
  const text = String(value ?? '');
  const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const toCSV = (headers, rows) =>
  [headers, ...rows].map((row) => row.map(toCell).join(',')).join('\n');

export const downloadCSV = (filename, headers, rows) => {
  const blob = new Blob(['\uFEFF', toCSV(headers, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
