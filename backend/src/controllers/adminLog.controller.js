/**
 * controllers/adminLog.controller.js
 *
 * Implements Platform Logging and Audit Controllers:
 *  - Serves paginated logs for Auth, Admin settings changes, AI Groq executions, stripe webhooks, scraper status and email dispatchers.
 */

const AuditLog = require('../models/AuditLog.model');
const { toStr, containsFilter, getPagination } = require('../utils/query');

// ─── GET /api/admin/logs ───────────────────────────────────────────
exports.getAllLogs = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12);
  const search   = toStr(req.query.search).trim();
  const category = toStr(req.query.category);
  const status   = toStr(req.query.status);

  const filter = {};

  if (category && category !== 'all') {
    filter.category = category;
  }
  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search) {
    filter.$or = [
      { action:  containsFilter(search) },
      { details: containsFilter(search) }
    ];
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .populate({ path: 'userId', select: 'name email' }),
    AuditLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { logs, total, page, pages: Math.ceil(total / limit) },
  });
};
