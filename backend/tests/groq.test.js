const mockCreate = jest.fn();
jest.mock('groq-sdk', () => jest.fn(() => ({ chat: { completions: { create: mockCreate } } })));
jest.mock('../src/config/logger', () => ({ warn: jest.fn() }));
const { complete, MODELS } = require('../src/config/groq');

const fail = (status) => Object.assign(new Error('x'), { status });
const used = () => mockCreate.mock.calls.map(([params]) => params.model);
beforeEach(() => mockCreate.mockReset());

test('the next model answers when one is at its limit', async () => {
  mockCreate.mockRejectedValueOnce(fail(429)).mockResolvedValueOnce('answer');
  expect(await complete({ max_tokens: 100 })).toBe('answer');
  expect(used()).toEqual(MODELS.slice(0, 2));
  expect(mockCreate.mock.calls[1][0].max_tokens).toBeGreaterThan(100); // room to think
});

test('a wrong request is not repeated, and the last failure is passed on', async () => {
  mockCreate.mockRejectedValueOnce(fail(400));
  await expect(complete({ max_tokens: 1 })).rejects.toMatchObject({ status: 400 });
  expect(used()).toHaveLength(1);

  mockCreate.mockReset().mockRejectedValue(fail(429));
  await expect(complete({ max_tokens: 1 })).rejects.toMatchObject({ status: 429 });
  expect(used()).toEqual(MODELS);
});
