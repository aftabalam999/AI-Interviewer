/**
 * utils/query.js — helpers for turning untrusted query-string values into
 * safe MongoDB filters and pagination options.
 */

// Express parses `?a[$ne]=1` into an object; only ever accept plain strings.
const toStr = (value, fallback = '') => (typeof value === 'string' ? value : fallback);

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Case-insensitive "contains" filter that treats the input literally.
const containsFilter = (value) => ({ $regex: escapeRegex(value.slice(0, 100)), $options: 'i' });

const getPagination = (query, defaultLimit = 10, maxLimit = 100) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
};

module.exports = { toStr, escapeRegex, containsFilter, getPagination };
