const Session = require('../models/Session.model');
const Interview = require('../models/Interview.model');
const User = require('../models/User.model');
const AppError = require('../utils/AppError');
const logger = require('../config/logger');
const { getPagination } = require('../utils/query');
const { evaluateAnswer, generateOverallFeedback } = require('../services/ai.service');

const ACTIVE = ['started', 'in_progress'];
const MAX_ANSWER_CHARS = 10000;
const EVALUATION_CONCURRENCY = 4; // stay under the AI provider's rate limit

// ─── POST /api/sessions/start ─────────────────────────────────────
exports.startSession = async (req, res, next) => {
  const { interviewId } = req.body;

  const interview = await Interview.findOne({ _id: interviewId, userId: req.user._id });
  if (!interview) return next(new AppError('Interview not found.', 404));

  // Allow start if status is 'ready' OR if questions were generated despite a stale status
  const hasQuestions = interview.questions && interview.questions.length > 0;
  if (!hasQuestions) {
    return next(new AppError('Interview questions have not been generated yet.', 400));
  }

  // Check for existing in-progress session
  const existingSession = await Session.findOne({
    userId: req.user._id,
    interviewId,
    status: { $in: ACTIVE },
  });

  if (existingSession) {
    return res.status(200).json({ success: true, session: existingSession, resumed: true });
  }

  interview.status = 'in_progress';
  await interview.save();

  const session = await Session.create({
    userId: req.user._id,
    interviewId,
    answers: [],
    status: 'started',
    startedAt: new Date(),
  });

  res.status(201).json({ success: true, session, interview });
};

// ─── POST /api/sessions/:id/answer ────────────────────────────────
exports.submitAnswer = async (req, res, next) => {
  const { questionId } = req.body;
  const skipped = req.body.skipped === true;
  const answerText = skipped || typeof req.body.answerText !== 'string'
    ? '' : req.body.answerText.slice(0, MAX_ANSWER_CHARS);
  const timeTaken = Math.max(0, Number(req.body.timeTaken) || 0);

  const session = await Session.findOne({
    _id: req.params.id,
    userId: req.user._id,
    status: { $in: ACTIVE },
  });

  if (!session) return next(new AppError('Active session not found.', 404));

  const interview = await Interview.findById(session.interviewId);
  if (!interview) return next(new AppError('Interview not found.', 404));
  const question = interview.questions.id(questionId);
  if (!question) return next(new AppError('Question not found in interview.', 404));

  // Check if already answered
  const existing = session.answers.find((a) => a.questionId.toString() === questionId);
  if (existing) {
    existing.answerText = answerText;
    existing.timeTaken = (existing.timeTaken || 0) + timeTaken;
    existing.skipped = skipped;
  } else {
    session.answers.push({
      questionId,
      questionText: question.questionText,
      answerText,
      timeTaken,
      skipped,
    });
  }

  session.status = 'in_progress';
  await session.save();

  res.status(200).json({ success: true, message: 'Answer saved.', session });
};

// ─── POST /api/sessions/:id/complete ─────────────────────────────
exports.completeSession = async (req, res, next) => {
  const session = await Session.findOne({
    _id: req.params.id,
    userId: req.user._id,
    status: { $in: ACTIVE },
  });

  if (!session) return next(new AppError('Active session not found.', 404));

  const interview = await Interview.findById(session.interviewId);
  if (!interview) return next(new AppError('Interview not found.', 404));

  // Questions that were never answered count as skipped, so leaving them out
  // cannot raise the score.
  const answered = new Set(session.answers.map((a) => a.questionId.toString()));
  if (!session.answers.some((a) => a.answerText)) {
    return next(new AppError('Answer at least one question before finishing.', 400));
  }
  interview.questions.forEach((q) => {
    if (!answered.has(q._id.toString())) {
      session.answers.push({ questionId: q._id, questionText: q.questionText, skipped: true });
    }
  });
  const order = new Map(interview.questions.map((q, i) => [q._id.toString(), i]));
  session.answers.sort((a, b) => order.get(a.questionId.toString()) - order.get(b.questionId.toString()));

  // ── AI Evaluate each answer ────────────────────────────────────
  const toEvaluate = [];
  session.answers.forEach((answer) => {
    if (answer.skipped || !answer.answerText) {
      answer.aiScore = 0;
      answer.aiFeedback = 'Question was skipped.';
    } else {
      toEvaluate.push(answer);
    }
  });

  let failures = 0;
  const evaluateNext = async () => {
    for (let answer = toEvaluate.shift(); answer; answer = toEvaluate.shift()) {
      try {
        const result = await evaluateAnswer({
          questionText: answer.questionText,
          answerText: answer.answerText,
          expectedKeywords: interview.questions.id(answer.questionId)?.expectedKeywords || [],
          jobTitle: interview.jobTitle,
        });
        answer.aiScore = result.score;
        answer.aiFeedback = result.feedback;
      } catch (err) {
        // An AI outage is not the candidate's fault: leave the answer out of the score.
        failures += 1;
        answer.aiScore = null;
        answer.aiFeedback = 'Evaluation unavailable. This answer is not counted in your score.';
        logger.error(`Answer evaluation failed: ${err.message}`);
      }
    }
  };
  const total = toEvaluate.length;
  await Promise.all(Array.from({ length: EVALUATION_CONCURRENCY }, evaluateNext));

  if (failures === total) {
    return next(new AppError('AI evaluation is unavailable right now. Your answers are saved, please try again.', 502));
  }

  // ── Generate overall feedback ──────────────────────────────────
  let overallData = {};
  try {
    overallData = await generateOverallFeedback({
      jobTitle: interview.jobTitle,
      answers: session.answers,
    });
  } catch (err) {
    logger.error(`Overall feedback failed: ${err.message}`);
  }

  // ── Finalize session ──────────────────────────────────────────
  const result = {
    answers: session.answers,
    // Calculated, so that it always agrees with the scores of the answers
    overallScore: session.calculateOverallScore(),
    overallFeedback: overallData.improvementTips?.join(' ') ?? '',
    strengths: overallData.strengths ?? [],
    areasForImprovement: overallData.weaknesses ?? [],
    recommendedResources: overallData.improvementTips ?? [],
    status: 'completed',
    completedAt: new Date(),
    totalTimeTaken: session.answers.reduce((s, a) => s + (a.timeTaken || 0), 0),
  };

  // Only the first of two simultaneous requests may finish the session.
  const completed = await Session.findOneAndUpdate(
    { _id: session._id, status: { $in: ACTIVE } },
    result,
    { returnDocument: 'after', runValidators: true }
  );
  if (!completed) {
    return res.status(200).json({ success: true, session: await Session.findById(session._id) });
  }

  // Update interview status and user's total sessions
  interview.status = 'completed';
  await interview.save();

  await User.findByIdAndUpdate(req.user._id, { $inc: { totalSessions: 1 } });

  res.status(200).json({ success: true, session: completed });
};

// ─── GET /api/sessions ────────────────────────────────────────────
exports.getMySessions = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const [sessions, total] = await Promise.all([
    Session.find({ userId: req.user._id })
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .populate({ path: 'interviewId', select: 'jobTitle company experienceLevel' })
      .select('-answers'),
    Session.countDocuments({ userId: req.user._id }),
  ]);

  res.status(200).json({
    success: true,
    count: sessions.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    sessions,
  });
};

// ─── GET /api/sessions/:id ────────────────────────────────────────
exports.getSessionById = async (req, res, next) => {
  const session = await Session.findOne({ _id: req.params.id, userId: req.user._id })
    .populate({ path: 'interviewId', select: 'jobTitle company experienceLevel questions' });

  if (!session) return next(new AppError('Session not found.', 404));
  res.status(200).json({ success: true, session });
};
