jest.mock('../src/services/resumeImport.service', () => ({}));
const { makeSlug } = require('../src/controllers/portfolio.controller');
const { pickLook, THEMES } = require('../src/services/portfolioLook.service');
const { cleanContent } = require('../src/services/resumeContent.service');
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

test('a new website uses the chosen template, or one that fits the profession', () => {
  const content = (fullName, headline) => cleanContent({ fullName, headline });
  const look = (fullName, headline, chosen) => pickLook(content(fullName, headline), chosen);

  expect(look('Asha', 'Software Engineer', 'retro')).toEqual({ theme: 'retro', accentColor: THEMES.retro });
  for (const wrong of [undefined, null, 'constructor', '<b>', { $gt: '' }]) {
    expect(['velvet', 'prism', 'atelier', 'aura', 'journey']).toContain(look('Asha', '', wrong).theme);
  }
  expect(look('Asha', 'Graphic Designer')).toEqual(look('Asha', 'Graphic Designer'));
  expect(['atelier', 'velvet', 'pop', 'pulse']).toContain(look('Asha', 'Graphic Designer').theme);
  const looks = new Set(Array.from({ length: 60 }, (_, i) => look(`Person ${i}`, 'Software Engineer').theme));
  expect(looks.size).toBe(5);
});
