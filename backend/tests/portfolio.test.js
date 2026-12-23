jest.mock('../src/services/resumeImport.service', () => ({}));
const { makeSlug } = require('../src/controllers/portfolio.controller');
const Portfolio = require('../src/models/Portfolio.model');

const slugError = (slug) => new Portfolio({ slug }).validate().then(() => undefined, (err) => err.errors.slug);

test('generated addresses are always valid', async () => {
  for (const name of ['Asha Verma', 'José  Núñez', 'आशा', '', '--', 'x'.repeat(100), `${'a'.repeat(29)} b`]) {
    expect(await slugError(makeSlug(name))).toBeUndefined();
  }
  expect(makeSlug('Asha Verma')).toMatch(/^asha-verma-[0-9a-f]{6}$/);
});

test('bad addresses are refused', async () => {
  for (const slug of ['ab', '-abc', 'abc-', 'a/b/c', 'a b c', '../admin', 'x'.repeat(41)]) {
    expect(await slugError(slug)).toBeDefined();
  }
});

test('a new portfolio is private and hides the phone number', () => {
  const portfolio = new Portfolio({});
  expect(portfolio.published).toBe(false);
  expect(portfolio.showPhone).toBe(false);
});
