/**
 * controllers/adminAuth.controller.js
 *
 * Handles admin-specific authentication:
 *   POST /api/admin/auth/logout  — clears session (stateless JWT, client clears token)
 *   POST /api/admin/auth/refresh — issues new access token from refresh token
 *   GET  /api/admin/auth/me      — returns current admin profile
 *
 * Signing in happens through Google (auth.controller.js); there is no admin password.
 */

const jwt      = require('jsonwebtoken');
const User     = require('../models/User.model');
const AppError = require('../utils/AppError');
const { generateAccessToken } = require('../utils/jwt.utils');
const { ADMIN_ROLES, getRolePermissions } = require('../middleware/rbac');


// ─── POST /api/admin/auth/logout ─────────────────────────────────
// JWT is stateless — client simply discards the token.
// This endpoint exists for audit logging and future token blocklist support.
exports.adminLogout = async (req, res) => {
  res.status(200).json({ success: true, message: 'Admin logged out successfully.' });
};

// ─── POST /api/admin/auth/refresh ────────────────────────────────
exports.adminRefreshToken = async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return next(new AppError('Refresh token is required.', 400));
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user    = await User.findById(decoded.id).select('+passwordChangedAt');

    if (!user) {
      return next(new AppError('Admin account no longer exists.', 401));
    }

    if (!ADMIN_ROLES.includes(user.role)) {
      return next(new AppError('Access denied. Admin privileges required.', 403));
    }

    if (!user.isActive) {
      return next(new AppError('Account has been deactivated.', 403));
    }

    if (user.isBanned) {
      return next(new AppError('Account has been banned.', 403));
    }

    if (user.changedPasswordAfter(decoded.iat)) {
      return next(new AppError('Password recently changed. Please log in again.', 401));
    }

    const newAccessToken = generateAccessToken(user._id);
    res.status(200).json({ success: true, accessToken: newAccessToken });

  } catch (err) {
    return next(new AppError('Invalid or expired refresh token. Please log in again.', 401));
  }
};

// ─── GET /api/admin/auth/me ───────────────────────────────────────
exports.getAdminMe = async (req, res) => {
  // req.admin is set by protectAdmin middleware
  const user = await User.findById(req.admin._id);
  res.status(200).json({
    success: true,
    admin: {
      _id:       user._id,
      name:      user.name,
      email:     user.email,
      role:      user.role,
      permissions: getRolePermissions(user.role),
      avatar:    user.avatar,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    }
  });
};
