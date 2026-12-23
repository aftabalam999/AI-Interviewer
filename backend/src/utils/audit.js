/**
 * utils/audit.js — writes real entries to the audit log.
 * Never throws: a logging failure must not break the action being logged.
 */

const AuditLog = require('../models/AuditLog.model');
const logger = require('../config/logger');

const audit = async (req, { category = 'admin', action, status = 'success', details, userId, metadata = {} }) => {
  try {
    await AuditLog.create({
      category,
      action,
      status,
      details,
      userId: userId ?? req?.admin?._id ?? null,
      metadata: { ip: req?.ip, ...metadata },
    });
  } catch (err) {
    logger.error(`Audit log write failed (${action}): ${err.message}`);
  }
};

module.exports = { audit };
