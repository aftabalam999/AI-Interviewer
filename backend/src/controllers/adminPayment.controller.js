/**
 * controllers/adminPayment.controller.js
 *
 * Implements Payment Management Controllers:
 *  - Paginated transactions, failed payments, and webhook logs list feeds.
 *  - Database stats aggregations for revenue charts, sales count, and failed rates.
 *  - Handles Refunds operations (marking database status refunded and logging refundReason).
 */

const Transaction = require('../models/Transaction.model');
const WebhookLog  = require('../models/WebhookLog.model');
const User        = require('../models/User.model');
const AppError    = require('../utils/AppError');
const { audit }   = require('../utils/audit');
const { toStr, containsFilter, getPagination } = require('../utils/query');

const STATUSES = ['success', 'failed', 'refunded'];

// ─── GET /api/admin/payments/transactions ──────────────────────────
exports.getAllTransactions = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12);
  const search = toStr(req.query.search).trim();
  // One status or a comma-separated list, e.g. "success,refunded"
  const statuses = toStr(req.query.status).split(',').filter((s) => STATUSES.includes(s));

  const filter = {};

  if (statuses.length) {
    filter.status = { $in: statuses };
  }

  // Handle Search: transactionId or populate and match user name/email
  let userIdsFilter = null;
  if (search) {
    // Search candidates by email/name first
    const users = await User.find({
      $or: [
        { name:  containsFilter(search) },
        { email: containsFilter(search) }
      ]
    }).select('_id');
    
    userIdsFilter = users.map(u => u._id);
    
    filter.$or = [
      { transactionId: containsFilter(search) },
      { userId: { $in: userIdsFilter } }
    ];
  }

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .populate({ path: 'userId', select: 'name email' })
      .populate({ path: 'planId', select: 'name price' }),
    Transaction.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { transactions, total, page, pages: Math.ceil(total / limit) },
  });
};

// ─── POST /api/admin/payments/transactions/:id/refund ──────────────
exports.refundTransaction = async (req, res, next) => {
  const { reason } = req.body;

  const tx = await Transaction.findById(req.params.id);
  if (!tx) return next(new AppError('Transaction not found.', 404));

  if (tx.status === 'refunded') {
    return next(new AppError('Transaction is already refunded.', 400));
  }
  if (tx.status === 'failed') {
    return next(new AppError('Cannot refund a failed payment.', 400));
  }

  tx.status = 'refunded';
  tx.refundReason = toStr(reason).trim() || 'Refund issued by Admin.';
  tx.refundedAt  = new Date();
  await tx.save();

  // Deduct candidate premium status or logs if related
  const user = await User.findById(tx.userId);
  if (user) {
    user.isPremium = false;
    await user.save();
  }

  await audit(req, {
    category: 'payment', action: 'transaction_refunded',
    details: `${req.admin.email} marked ${tx.transactionId} as refunded.`,
    metadata: { transactionId: tx.transactionId, amount: tx.amount, reason: tx.refundReason },
  });

  // No payment provider is connected, so no money is moved here.
  res.status(200).json({
    success: true,
    message: 'Transaction marked as refunded and premium status revoked. Send the money back in your payment provider.',
    transaction: tx,
  });
};

// ─── GET /api/admin/payments/stats ─────────────────────────────────
exports.getPaymentStats = async (req, res) => {
  // Aggregate Stats
  const revenueAggregate = await Transaction.aggregate([
    { $match: { status: 'success' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const totalRevenue = revenueAggregate[0]?.total || 0;

  const successfulSales = await Transaction.countDocuments({ status: 'success' });
  const refundedSales   = await Transaction.countDocuments({ status: 'refunded' });
  const failedSales     = await Transaction.countDocuments({ status: 'failed' });

  // Get total refunded sum
  const refundAggregate = await Transaction.aggregate([
    { $match: { status: 'refunded' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const totalRefunded = refundAggregate[0]?.total || 0;

  res.status(200).json({
    success: true,
    data: {
      totalRevenue,
      successfulSales,
      refundedSales,
      failedSales,
      totalRefunded,
    },
  });
};

// ─── GET /api/admin/payments/webhooks ──────────────────────────────
exports.getWebhookLogs = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12);

  const [logs, total] = await Promise.all([
    WebhookLog.find().sort('-createdAt').skip(skip).limit(limit),
    WebhookLog.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: { logs, total, page, pages: Math.ceil(total / limit) },
  });
};
