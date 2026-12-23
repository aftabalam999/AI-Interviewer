/**
 * routes/admin.routes.js
 *
 * Two route groups:
 *  1. /api/admin/auth/*  — Public admin auth (login, refresh, logout, me)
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
  adminLogin,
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
  createTemplate,
  getAllTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
} = require('../controllers/adminTemplate.controller');

const {
  getAllPrompts,
  getPromptById,
  updatePrompt,
  restorePromptVersion,
} = require('../controllers/adminPrompt.controller');

const {
  createPlan,
  getAllPlans,
  getPlanStats,
  getPlanById,
  updatePlan,
  deletePlan,
} = require('../controllers/adminPlan.controller');

const {
  getAllTransactions,
  refundTransaction,
  getPaymentStats,
  getWebhookLogs,
} = require('../controllers/adminPayment.controller');

const {
  getSettings,
  saveSettings,
} = require('../controllers/adminSettings.controller');

const {
  getAnalytics,
} = require('../controllers/adminAnalytics.controller');

const {
  getAllLogs,
} = require('../controllers/adminLog.controller');

// ── Admin Auth (public) ───────────────────────────────────────────
// POST /api/admin/auth/login    — Admin login (email + password)
// POST /api/admin/auth/logout   — Admin logout
// POST /api/admin/auth/refresh  — Refresh admin access token
// GET  /api/admin/auth/me       — Get current admin profile
router.post('/auth/login',   adminLogin);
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
router.get('/interviews',              requirePermission('view:users', 'view:templates'), getAllInterviews);
router.delete('/interviews/:id',       requirePermission('delete:content'), deleteInterview);

// ── Sessions ──────────────────────────────────────────────────────
router.get('/sessions',                requirePermission('view:users'), getAllSessions);
router.delete('/sessions/:id',         requirePermission('delete:content'), deleteSession);

// ── Resumes ───────────────────────────────────────────────────────
router.get('/resumes',                 requirePermission('view:users'), getAllResumes);
router.delete('/resumes/:id',          requirePermission('delete:content'), deleteResume);

// ── Interview Templates ───────────────────────────────────────────
router.get('/templates',               requirePermission('view:templates'), getAllTemplates);
router.post('/templates',              requirePermission('create:templates'), createTemplate);
router.get('/templates/:id',           requirePermission('view:templates'), getTemplateById);
router.patch('/templates/:id',         requirePermission('update:templates'), updateTemplate);
router.delete('/templates/:id',        requirePermission('delete:templates'), deleteTemplate);

// ── Prompt Editor Control ─────────────────────────────────────────
router.get('/prompts',                 requirePermission('view:prompts'), getAllPrompts);
router.get('/prompts/:id',             requirePermission('view:prompts'), getPromptById);
router.patch('/prompts/:id',           requirePermission('update:prompts'), updatePrompt);
router.post('/prompts/:id/restore',    requirePermission('update:prompts'), restorePromptVersion);

// ── Subscription Plans ────────────────────────────────────────────
router.get('/plans',                   requirePermission('view:settings'), getAllPlans);
router.get('/plans/stats',             requirePermission('view:settings'), getPlanStats);
router.post('/plans',                  requirePermission('update:settings'), createPlan);
router.get('/plans/:id',               requirePermission('view:settings'), getPlanById);
router.patch('/plans/:id',             requirePermission('update:settings'), updatePlan);
router.delete('/plans/:id',            requirePermission('update:settings'), deletePlan);

// ── Payment Control ───────────────────────────────────────────────
router.get('/payments/transactions',   requirePermission('view:payments'), getAllTransactions);
router.get('/payments/stats',          requirePermission('view:payments'), getPaymentStats);
router.post('/payments/transactions/:id/refund', requirePermission('refund:payments'), refundTransaction);
router.get('/payments/webhooks',       requirePermission('view:payments'), getWebhookLogs);

// ── Settings Control ──────────────────────────────────────────────
router.get('/settings',                requirePermission('view:settings'), getSettings);
router.patch('/settings',              requirePermission('update:settings'), saveSettings);

// ── Analytics Control ─────────────────────────────────────────────
router.get('/analytics/stats',         requirePermission('view:analytics'), getAnalytics);

// ── Audit Log Control ─────────────────────────────────────────────
router.get('/logs',                    requirePermission('view:logs'), getAllLogs);

module.exports = router;
