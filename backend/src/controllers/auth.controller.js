const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User.model');
const AppError = require('../utils/AppError');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt.utils');
const { ADMIN_ROLES } = require('../middleware/rbac');
const { audit } = require('../utils/audit');
const logger = require('../config/logger');

const isAdminEmail = (email) => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail) && email.toLowerCase() === adminEmail;
};

const getGoogleRedirectUri = () => process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/auth/google/callback';

exports.googleAuth = (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(503).json({ success: false, message: 'Google sign-in is not configured.' });
  }

  const state = crypto.randomBytes(24).toString('hex');
  // Goes back to the browser that started the sign-in, which only accepts its own (lib/loginNonce.js)
  const nonce = /^[0-9a-f]{48}$/.test(req.query.nonce) ? req.query.nonce : '';
  res.setHeader('Set-Cookie', `google_oauth_state=${state}.${nonce}; HttpOnly; SameSite=Lax; Path=/; Max-Age=600${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: getGoogleRedirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'online',
    prompt: 'select_account',
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
};

exports.googleCallback = async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const cookies = Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map((part) => {
    const [key, ...value] = part.trim().split('=');
    return [key, value.join('=')];
  }));

  const [state, nonce = ''] = (cookies.google_oauth_state || '').split('.');

  if (req.query.error || !req.query.code || !state || req.query.state !== state) {
    return res.redirect(`${clientUrl}/register?googleError=cancelled`);
  }

  try {
    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', new URLSearchParams({
      code: req.query.code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: getGoogleRedirectUri(),
      grant_type: 'authorization_code',
    }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });

    const profileResponse = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenResponse.data.access_token}` },
    });
    const profile = profileResponse.data;

    if (!profile.email || profile.email_verified !== true) {
      return res.redirect(`${clientUrl}/register?googleError=unverified`);
    }

    let user = await User.findOne({ email: profile.email.toLowerCase() }).select('+googleId');
    if (!user) {
      user = await User.create({
        name: (profile.name?.trim().length >= 2 ? profile.name.trim() : `User ${profile.email.split('@')[0]}`).slice(0, 50),
        email: profile.email,
        avatar: profile.picture || null,
        googleId: profile.sub,
      });
    } else if (!user.googleId) {
      // Accounts from before Google sign-in were created without verifying the email,
      // possibly by somebody else. Google has now proven who owns the address, so
      // end every session that was opened earlier.
      user.googleId = profile.sub;
      user.sessionsValidFrom = new Date();
    }

    if (!user.isActive || user.isBanned) {
      return res.redirect(`${clientUrl}/register?googleError=inactive`);
    }

    // Safe because Google has verified the address
    if (isAdminEmail(profile.email)) user.role = 'super_admin';

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    if (ADMIN_ROLES.includes(user.role)) {
      await audit(req, {
        category: 'auth', action: 'admin_login_success',
        userId: user._id, details: `${user.email} signed in with Google.`,
      });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    return res.redirect(`${clientUrl}/auth/callback#accessToken=${encodeURIComponent(accessToken)}&refreshToken=${encodeURIComponent(refreshToken)}&nonce=${nonce}`);
  } catch (error) {
    logger.error(`Google sign-in failed: ${JSON.stringify(error.response?.data) || error.message}`);
    return res.redirect(`${clientUrl}/register?googleError=failed`);
  }
};

// ─── POST /api/auth/refresh ────────────────────────────────────────
exports.refreshToken = async (req, res, next) => {
  const { refreshToken } = req.body;

  if (typeof refreshToken !== 'string' || !refreshToken) {
    return next(new AppError('Refresh token is required.', 400));
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+sessionsValidFrom');
    if (!user) return next(new AppError('User no longer exists.', 401));
    if (!user.isActive || user.isBanned || user.sessionEndedAfter(decoded.iat)) {
      return next(new AppError('Session is no longer valid. Please log in again.', 401));
    }

    const accessToken = generateAccessToken(user._id);

    res.status(200).json({ success: true, accessToken });
  } catch {
    return next(new AppError('Invalid or expired refresh token.', 401));
  }
};

// ─── GET /api/auth/me ─────────────────────────────────────────────
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({ success: true, user });
};
