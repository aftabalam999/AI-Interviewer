/**
 * middleware/rateLimits.js — request limits per visitor and per account.
 */

const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');

/**
 * The visitor's address. On Render every request arrives through Cloudflare, so
 * the usual proxy headers name one of its servers and unrelated visitors would
 * share a limit. Cloudflare always sets cf-connecting-ip itself, which means a
 * client cannot fake it there; anywhere else the header is not trusted.
 */
const clientIp = (req) => {
  const ip = (process.env.RENDER && req.headers['cf-connecting-ip']) || req.ip || '';
  // One IPv6 customer controls a whole /64 block, so count the block
  return ip.includes(':') && !ip.includes('.') ? ip.split(':').slice(0, 4).join(':') : ip;
};

// Signed-in users are counted one by one: a classroom or office shares one address.
const visitorKey = (req) => {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (token) {
    try {
      return `user:${jwt.verify(token, process.env.JWT_SECRET).id}`;
    } catch { /* expired or fake: count by address */ }
  }
  return clientIp(req);
};

const options = { standardHeaders: true, legacyHeaders: false };

const apiLimiter = rateLimit({
  ...options,
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 300,
  keyGenerator: visitorKey,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

// For routes that call the paid AI provider. Use after `protect`.
const aiLimiter = rateLimit({
  ...options,
  windowMs: 60 * 60 * 1000,
  max: 30,
  keyGenerator: (req) => req.user._id.toString(),
  message: { success: false, message: 'You have used the AI a lot in the last hour. Please try again later.' },
});

module.exports = { clientIp, visitorKey, apiLimiter, aiLimiter };
