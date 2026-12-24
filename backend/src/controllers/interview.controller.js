const Interview = require('../models/Interview.model');
const Resume = require('../models/Resume.model');
const Session = require('../models/Session.model');
const AppError = require('../utils/AppError');
const aiError = require('../utils/aiError');
const logger = require('../config/logger');
const { toStr, containsFilter, getPagination } = require('../utils/query');
const { generateInterviewQuestions } = require('../services/ai.service');

// A generation still marked "generating" after this long died with the server.
const GENERATION_TIMEOUT_MS = 3 * 60 * 1000;

// ─── POST /api/interviews ─────────────────────────────────────────
exports.createInterview = async (req, res, next) => {
  const {
    jobTitle,
    jobDescription,
    company,
    experienceLevel,
    questionTypes,
    numberOfQuestions,
    resumeId,
  } = req.body;

  if (resumeId && !(await Resume.exists({ _id: String(resumeId), userId: req.user._id }))) {
    return next(new AppError('Resume not found.', 404));
  }

  const interview = await Interview.create({
    userId: req.user._id,
    jobTitle,
    jobDescription,
    company,
    experienceLevel,
    questionTypes,
    numberOfQuestions,
    resumeId: resumeId || null,
    status: 'draft',
    generationStatus: 'pending',
  });

  res.status(201).json({ success: true, interview });
};

// ─── POST /api/interviews/:id/generate ────────────────────────────
exports.generateQuestions = async (req, res, next) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user._id });
  if (!interview) return next(new AppError('Interview not found.', 404));

  // Sessions point at question ids, so replacing the questions would break them.
  if (['in_progress', 'completed'].includes(interview.status)) {
    return next(new AppError('This interview has already been started. Create a new one instead.', 400));
  }

  // Claim the generation atomically so a double click cannot run it twice.
  const claimed = await Interview.findOneAndUpdate(
    {
      _id: interview._id,
      $or: [
        { generationStatus: { $ne: 'generating' } },
        { updatedAt: { $lt: new Date(Date.now() - GENERATION_TIMEOUT_MS) } },
      ],
    },
    { generationStatus: 'generating', generationError: null }
  );
  if (!claimed) {
    return next(new AppError('Questions are already being generated.', 400));
  }

  // Fetch resume text if linked
  let resumeText = null;
  if (interview.resumeId) {
    const resume = await Resume.findOne({ _id: interview.resumeId, userId: req.user._id }).select('extractedText');
    resumeText = resume?.extractedText ?? null;
  }

  try {
    const questions = await generateInterviewQuestions({
      jobTitle: interview.jobTitle,
      jobDescription: interview.jobDescription,
      experienceLevel: interview.experienceLevel,
      questionTypes: interview.questionTypes,
      numberOfQuestions: interview.numberOfQuestions,
      resumeText,
    });

    interview.questions = questions;
    interview.generationStatus = 'generated';
    interview.generationError = null;
    interview.status = 'ready';
    await interview.save();

    res.status(200).json({
      success: true,
      message: `${questions.length} questions generated successfully.`,
      interview,
    });
  } catch (err) {
    interview.generationStatus = 'failed';
    interview.generationError = err.message;
    await interview.save();
    logger.error(`Question generation failed: ${err.message}`);
    return next(aiError(err, 'AI could not generate questions right now. Please try again.'));
  }
};

// ─── GET /api/interviews ──────────────────────────────────────────
exports.getMyInterviews = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = { userId: req.user._id };
  const search = toStr(req.query.search).trim();
  if (search) filter.$or = [{ jobTitle: containsFilter(search) }, { company: containsFilter(search) }];

  const [interviews, total] = await Promise.all([
    Interview.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .select('-questions'),
    Interview.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: interviews.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    interviews,
  });
};

// ─── GET /api/interviews/:id ──────────────────────────────────────
exports.getInterviewById = async (req, res, next) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user._id })
    .populate({ path: 'resumeId', match: { userId: req.user._id }, select: 'originalName' });

  if (!interview) return next(new AppError('Interview not found.', 404));
  res.status(200).json({ success: true, interview });
};

// ─── DELETE /api/interviews/:id ───────────────────────────────────
exports.deleteInterview = async (req, res, next) => {
  const interview = await Interview.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!interview) return next(new AppError('Interview not found.', 404));

  // Finished results stay in the history; unfinished sessions can no longer continue.
  await Session.updateMany(
    { interviewId: interview._id, status: { $in: ['started', 'in_progress'] } },
    { status: 'abandoned' }
  );

  res.status(200).json({ success: true, message: 'Interview deleted.' });
};
