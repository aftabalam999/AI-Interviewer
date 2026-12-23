const mockUsers = { findOne: jest.fn(), create: jest.fn() };

jest.mock('axios');
jest.mock('../src/models/User.model', () => mockUsers);
jest.mock('../src/utils/audit', () => ({ audit: jest.fn() }));

const axios = require('axios');
const { googleCallback, login } = require('../src/controllers/auth.controller');

const makeUser = (fields) => ({
  _id: 'u1', role: 'candidate', isActive: true, googleId: 'g1', save: jest.fn(), ...fields,
});

const signIn = async (user, profile) => {
  axios.post.mockResolvedValue({ data: { access_token: 't' } });
  axios.get.mockResolvedValue({ data: { sub: 'g1', name: 'Test', email_verified: true, ...profile } });
  mockUsers.findOne.mockReturnValue({ select: async () => user });
  const res = { redirect: jest.fn() };
  await googleCallback({ query: { code: 'c', state: 's' }, headers: { cookie: 'google_oauth_state=s' } }, res);
  return res.redirect.mock.calls[0][0];
};

beforeEach(() => {
  process.env.JWT_SECRET = 'a';
  process.env.JWT_REFRESH_SECRET = 'b';
  process.env.ADMIN_EMAIL = 'Boss@Example.com';
});

test('ADMIN_EMAIL becomes super admin on Google sign-in', async () => {
  const user = makeUser();
  expect(await signIn(user, { email: 'boss@example.com' })).toContain('#accessToken=');
  expect(user.role).toBe('super_admin');
});

test('other addresses stay candidates, also when ADMIN_EMAIL is empty', async () => {
  const user = makeUser();
  await signIn(user, { email: 'someone@example.com' });
  process.env.ADMIN_EMAIL = '';
  await signIn(user, { email: 'someone@example.com' });
  expect(user.role).toBe('candidate');
});

test('an address Google has not verified gets nothing', async () => {
  const user = makeUser();
  expect(await signIn(user, { email: 'boss@example.com', email_verified: false })).toContain('googleError=unverified');
  expect(user.role).toBe('candidate');
});

test('a password set before the first Google sign-in stops working', async () => {
  const user = makeUser({ googleId: null, password: 'attacker' });
  await signIn(user, { email: 'boss@example.com' });
  expect(user.password).not.toBe('attacker');
  expect(user.passwordChangedAt).toBeInstanceOf(Date);
});

test('staff cannot sign in with a password', async () => {
  mockUsers.findOne.mockReturnValue({ select: async () => makeUser({ role: 'super_admin', comparePassword: async () => true }) });
  const next = jest.fn();
  await login({ body: { email: 'boss@example.com', password: 'x' } }, {}, next);
  expect(next.mock.calls[0][0].statusCode).toBe(403);
});
