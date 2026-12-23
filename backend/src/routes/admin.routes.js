/**
 * routes/admin.routes.js
 *
 * Two route groups:
 *  1. /api/admin/auth/*  — Public admin auth (refresh, logout, me)
 *  2. /api/admin/*       — Protected admin CRUD (all resources)
 *
 * Uses adminAuth middleware (separate from user auth) so tokens are
 * validated against admin roles independently.
 */

const express = require('express');
const router  = express.Router();

const { protectAdmin, requireSuperAdmin } = require('../middleware/adminAuth.middleware');
const { requirePermission } = require('../middleware/rbac');

const {
  adminLogout,
  adminRefreshToken,
  getAdminMe,
} = require('../controllers/adminAuth.controller');

const {
  getStats,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  bulkUserAction,
  getAllInterviews,
  deleteInterview,
  getAllSessions,
  deleteSession,
  getAllResumes,
  deleteResume,
} = require('../controllers/admin.controller');

const {
  getAllPrompts,
  getPromptById,
  updatePrompt,
  restorePromptVersion,
} = require('../controllers/adminPrompt.controller');

const {
  getAnalytics,
} = require('../controllers/adminAnalytics.controller');

const {
  getAllLogs,
} = require('../controllers/adminLog.controller');

// ── Admin Auth (public) ───────────────────────────────────────────
// POST /api/admin/auth/logout   — Admin logout
// POST /api/admin/auth/refresh  — Refresh admin access token
// GET  /api/admin/auth/me       — Get current admin profile
router.post('/auth/logout',  adminLogout);
router.post('/auth/refresh', adminRefreshToken);
router.get('/auth/me',       protectAdmin, getAdminMe);

// ── Protected admin routes (any staff role + the listed permission) ─────
router.use(protectAdmin);

// ── Stats ─────────────────────────────────────────────────────────
router.get('/stats', getStats);

// ── Users ─────────────────────────────────────────────────────────
router.get('/users',           requirePermission('view:users'), getAllUsers);
router.post('/users/bulk',     requirePermission('update:users'), bulkUserAction);
router.get('/users/:id',       requirePermission('view:users'), getUserById);
router.patch('/users/:id',     requirePermission('update:users'), updateUser);
router.delete('/users/:id',    requireSuperAdmin, deleteUser);   // Super Admin only

// ── Interviews ────────────────────────────────────────────────────
router.get('/interviews',              requirePermission('view:users'), getAllInterviews);
router.delete('/interviews/:id',       requirePermission('delete:content'), deleteInterview);

// ── Sessions ──────────────────────────────────────────────────────
router.get('/sessions',                requirePermission('view:users'), getAllSessions);
router.delete('/sessions/:id',         requirePermission('delete:content'), deleteSession);

// ── Resumes ───────────────────────────────────────────────────────
router.get('/resumes',                 requirePermission('view:users'), getAllResumes);
router.delete('/resumes/:id',          requirePermission('delete:content'), deleteResume);

// ── Prompt Editor Control ─────────────────────────────────────────
router.get('/prompts',                 requirePermission('view:prompts'), getAllPrompts);
router.get('/prompts/:id',             requirePermission('view:prompts'), getPromptById);
router.patch('/prompts/:id',           requirePermission('update:prompts'), updatePrompt);
router.post('/prompts/:id/restore',    requirePermission('update:prompts'), restorePromptVersion);

// ── Analytics Control ─────────────────────────────────────────────
router.get('/analytics/stats',         requirePermission('view:analytics'), getAnalytics);

// ── Audit Log Control ─────────────────────────────────────────────
router.get('/logs',                    requirePermission('view:logs'), getAllLogs);

module.exports = router;
