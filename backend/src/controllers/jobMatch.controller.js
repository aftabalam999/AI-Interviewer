const JobMatch = require('../models/JobMatch.model');
const Resume = require('../models/Resume.model');
const AppError = require('../utils/AppError');
const aiError = require('../utils/aiError');
const logger = require('../config/logger');
const { toStr } = require('../utils/query');
const { importBuiltResume } = require('../services/resumeImport.service');
const { analyseMatch, writeCoverLetter, contentToText, MAX_LETTER_CHARS } = require('../services/jobMatch.service');

const MAX_PER_USER = 30;

/** The text of an uploaded resume, or of one from the builder. */
const readResume = async ({ resumeId, builtResumeId }, userId) => {
  if (builtResumeId) {
    const { content, title } = await importBuiltResume(builtResumeId, userId);
    return { builtResumeId, resumeName: title, resumeText: contentToText(content) };
  }
  const resume = await Resume.findOne({ _id: String(resumeId), userId });
  if (!resume) throw new AppError('Resume not found.', 404);
  return { resumeId, resumeName: resume.originalName, resumeText: resume.extractedText };
};

// ─── GET /api/job-matches ─────────────────────────────────────────
exports.getAll = async (req, res) => {
  const matches = await JobMatch.find({ userId: req.user._id })
    .sort('-createdAt')
    .select('jobTitle company resumeName score createdAt');
  res.status(200).json({ success: true, matches });
};

// ─── GET /api/job-matches/:id ─────────────────────────────────────
exports.getById = async (req, res, next) => {
  const match = await JobMatch.findOne({ _id: req.params.id, userId: req.user._id }).select('-resumeText');
  if (!match) return next(new AppError('Job match not found.', 404));
  res.status(200).json({ success: true, match });
};

// ─── POST /api/job-matches ────────────────────────────────────────
exports.create = async (req, res, next) => {
  const { resumeId, builtResumeId } = req.body;
  if (!resumeId && !builtResumeId) return next(new AppError('Choose a resume first.', 400));
  if (await JobMatch.countDocuments({ userId: req.user._id }) >= MAX_PER_USER) {
    return next(new AppError(`You can keep up to ${MAX_PER_USER} job matches. Delete one first.`, 400));
  }

  const resume = await readResume({ resumeId, builtResumeId }, req.user._id);
  if (!resume.resumeText) {
    return next(new AppError('This resume has no readable text. Use a PDF or Word file that is not a scan.', 400));
  }

  const match = new JobMatch({
    userId: req.user._id,
    jobTitle: toStr(req.body.jobTitle),
    company: toStr(req.body.company),
    jobDescription: toStr(req.body.jobDescription).trim(),
    score: 0,
    ...resume,
  });
  await match.validate(); // before the AI is asked

  try {
    match.set(await analyseMatch(match));
  } catch (err) {
    logger.error(`Job match failed: ${err.message}`);
    return next(aiError(err, 'AI could not compare your resume right now. Please try again.'));
  }
  await match.save();
  res.status(201).json({ success: true, match: { _id: match._id } });
};

// ─── POST /api/job-matches/:id/cover-letter ───────────────────────
exports.createCoverLetter = async (req, res, next) => {
  const match = await JobMatch.findOne({ _id: req.params.id, userId: req.user._id });
  if (!match) return next(new AppError('Job match not found.', 404));

  try {
    match.coverLetter = await writeCoverLetter(match);
  } catch (err) {
    logger.error(`Cover letter failed: ${err.message}`);
    return next(aiError(err, 'AI could not write the letter right now. Please try again.'));
  }
  await match.save();
  res.status(200).json({ success: true, coverLetter: match.coverLetter });
};

// ─── PUT /api/job-matches/:id/cover-letter ────────────────────────
exports.updateCoverLetter = async (req, res, next) => {
  const match = await JobMatch.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { coverLetter: toStr(req.body.coverLetter).slice(0, MAX_LETTER_CHARS) }
  );
  if (!match) return next(new AppError('Job match not found.', 404));
  res.status(200).json({ success: true });
};

// ─── DELETE /api/job-matches/:id ──────────────────────────────────
exports.remove = async (req, res, next) => {
  const match = await JobMatch.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!match) return next(new AppError('Job match not found.', 404));
  res.status(200).json({ success: true, message: 'Job match deleted.' });
};
