process.env.JWT_SECRET = 'secret';
const jwt = require('jsonwebtoken');
const { clientIp, visitorKey } = require('../src/middleware/rateLimits');

afterEach(() => { delete process.env.RENDER; });

test('uses the Cloudflare address on Render only', () => {
  const req = { ip: '10.0.0.1', headers: { 'cf-connecting-ip': '1.2.3.4' } };
  expect(clientIp(req)).toBe('10.0.0.1');
  process.env.RENDER = 'true';
  expect(clientIp(req)).toBe('1.2.3.4');
});

test('counts an IPv6 block as one visitor', () => {
  expect(clientIp({ ip: '2001:db8:1:2:aaaa::1', headers: {} })).toBe('2001:db8:1:2');
});

test('counts signed-in users separately, but not with a fake token', () => {
  const key = (token) => visitorKey({ ip: '5.5.5.5', headers: { authorization: `Bearer ${token}` } });
  expect(key(jwt.sign({ id: 'u1' }, 'secret'))).toBe('user:u1');
  expect(key(jwt.sign({ id: 'u1' }, 'other'))).toBe('5.5.5.5');
});
