/**
 * controllers/adminAnalytics.controller.js
 *
 * Implements Platform-wide Analytics Aggregations.
 * Evaluates candidates signup growth, transaction conversions, mock interview durations,
 * completion scores, and active cohort retention rates.
 */

const User        = require('../models/User.model');
const Session     = require('../models/Session.model');
const Transaction = require('../models/Transaction.model');

// Helper to stagger date intervals
const getStartDateFromRange = (range) => {
  const now = new Date();
  switch (range) {
    case '7d':
      return new Date(now.setDate(now.getDate() - 7));
    case '90d':
      return new Date(now.setDate(now.getDate() - 90));
    case '1y':
      return new Date(now.setFullYear(now.getFullYear() - 1));
    case '30d':
    default:
      return new Date(now.setDate(now.getDate() - 30));
  }
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const RETENTION_WEEKS = 5;

/**
 * Weekly retention: of the candidates who signed up at least N weeks ago, the
 * share that ran a session during week N after signing up.
 */
const getRetention = async () => {
  const activity = await Session.aggregate([
    { $lookup: { from: User.collection.name, localField: 'userId', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    { $match: { 'user.role': 'candidate' } },
    {
      $group: {
        _id: {
          userId: '$userId',
          week: { $floor: { $divide: [{ $subtract: ['$createdAt', '$user.createdAt'] }, WEEK_MS] } },
        },
      },
    },
    { $match: { '_id.week': { $gte: 0, $lt: RETENTION_WEEKS } } },
    { $group: { _id: '$_id.week', users: { $sum: 1 } } },
  ]);
  const activeByWeek = Object.fromEntries(activity.map((a) => [a._id, a.users]));

  return Promise.all(Array.from({ length: RETENTION_WEEKS }, async (_, week) => {
    const eligible = await User.countDocuments({
      role: 'candidate',
      createdAt: { $lte: new Date(Date.now() - week * WEEK_MS) },
    });
    const rate = eligible ? Math.round(((activeByWeek[week] || 0) / eligible) * 1000) / 10 : 0;
    return { cohort: week === 0 ? 'Week 0 (Start)' : `Week ${week}`, rate };
  }));
};

// ─── GET /api/admin/analytics ──────────────────────────────────────
exports.getAnalytics = async (req, res) => {
  const range = req.query.range || '30d';
  const start = getStartDateFromRange(range);

  // 1. General Cohorts Counts
  const [totalCandidates, premiumCandidates, activeSessionsCount, completedSessionsCount] = await Promise.all([
    User.countDocuments({ role: 'candidate' }),
    User.countDocuments({ role: 'candidate', isPremium: true }),
    Session.countDocuments(),
    Session.countDocuments({ status: 'completed' }),
  ]);

  // Calculations
  const conversionRate = totalCandidates > 0 ? parseFloat(((premiumCandidates / totalCandidates) * 100).toFixed(2)) : 0;
  const completionRate = activeSessionsCount > 0 ? parseFloat(((completedSessionsCount / activeSessionsCount) * 100).toFixed(2)) : 0;

  // Average Mock Score
  const avgScoreRes = await Session.aggregate([
    { $match: { overallScore: { $ne: null } } },
    { $group: { _id: null, avg: { $avg: '$overallScore' } } }
  ]);
  const averageMockScore = avgScoreRes[0]?.avg ? parseFloat(avgScoreRes[0].avg.toFixed(1)) : 0;

  // 2. Growth Registrations Trend (Daily grouping)
  const registrationsTrend = await User.aggregate([
    { $match: { createdAt: { $gte: start }, role: 'candidate' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // 3. Subscription Revenue Trend (Daily sum)
  const revenueTrend = await Transaction.aggregate([
    { $match: { createdAt: { $gte: start }, status: 'success' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        amount: { $sum: '$amount' },
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // 4. Interviews Sessions Trend (Daily runs)
  const sessionsTrend = await Session.aggregate([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Helper function to fill missing date entries with zero-counts
  const fillMissingDates = (trendData, field = 'count') => {
    const datesMap = {};
    trendData.forEach(item => {
      datesMap[item._id] = item[field] || 0;
    });

    const result = [];
    const endRange = new Date();
    const curr = new Date(start);
    while (curr <= endRange) {
      const dateStr = curr.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        [field]: datesMap[dateStr] || 0,
      });
      curr.setDate(curr.getDate() + 1);
    }
    return result;
  };

  const formattedUsersTrend     = fillMissingDates(registrationsTrend, 'count');
  const formattedRevenueTrend   = fillMissingDates(revenueTrend, 'amount');
  const formattedSessionsTrend  = fillMissingDates(sessionsTrend, 'count');

  const retentionCohort = await getRetention();

  res.status(200).json({
    success: true,
    data: {
      metrics: {
        totalCandidates,
        premiumCandidates,
        conversionRate,
        activeSessionsCount,
        completedSessionsCount,
        completionRate,
        averageMockScore,
      },
      trends: {
        users: formattedUsersTrend,
        revenue: formattedRevenueTrend,
        sessions: formattedSessionsTrend,
      },
      retention: retentionCohort,
    }
  });
};
