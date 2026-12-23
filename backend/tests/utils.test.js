const { normalizeText } = require('../src/utils/normalizer');
const { containsFilter, getPagination, toStr } = require('../src/utils/query');
const { hasPermission } = require('../src/middleware/rbac');

describe('normalizeText', () => {
  test('leaves everyday words alone', () => {
    expect(normalizeText('I go to the next team')).toBe('I go to the next team');
  });
  test('keeps date ranges but hides phone numbers', () => {
    expect(normalizeText('Engineer 2019 - 2023')).toContain('2019 - 2023');
    expect(normalizeText('Call +91 98765 43210')).toContain('[phone]');
  });
  test('keeps non-English text', () => {
    expect(normalizeText('सॉफ्टवेयर इंजीनियर')).toBe('सॉफ्टवेयर इंजीनियर');
  });
  test('still expands abbreviations', () => {
    expect(normalizeText('JS and GO')).toBe('JavaScript and Golang');
  });
});

describe('query helpers', () => {
  test('search text is matched literally', () => {
    expect(new RegExp(containsFilter('c++ (').$regex).test('c++ (senior)')).toBe(true);
  });
  test('operators in the query string are ignored', () => {
    expect(toStr({ $ne: 'x' })).toBe('');
  });
  test('pagination stays in range', () => {
    expect(getPagination({ page: '-4', limit: '99999' })).toEqual({ page: 1, limit: 100, skip: 0 });
  });
});

test('roles only get their own permissions', () => {
  expect(hasPermission('support', 'view:users')).toBe(true);
  expect(hasPermission('support', 'view:settings')).toBe(false);
  expect(hasPermission('content_manager', 'view:users')).toBe(false);
  expect(hasPermission('candidate', 'view:users')).toBe(false);
});
