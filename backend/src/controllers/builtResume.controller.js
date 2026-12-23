const BuiltResume = require('../models/BuiltResume.model');
const Resume = require('../models/Resume.model');
const AppError = require('../utils/AppError');
const logger = require('../config/logger');
const { toStr } = require('../utils/query');
const { extractResumeContent } = require('../services/ai.service');
const { MAX_RESUME_CHARS } = require('../services/textExtraction.service');
const { cleanContent } = require('../services/resumeContent.service');

const MAX_PER_USER = 20;

const pickDesign = ({ title, template, accentColor }) => ({
  ...(toStr(title).trim() && { title: toStr(title).trim().slice(0, 100) }),
  ...(template !== undefined && { template }),
  ...(accentColor !== undefined && { accentColor }),
});

// ─── GET /api/resume-builder ──────────────────────────────────────
exports.getAll = async (req, res) => {
  const resumes = await BuiltResume.find({ userId: req.user._id })
    .sort('-updatedAt')
    .select('title template accentColor createdAt updatedAt');
  res.status(200).json({ success: true, resumes });
};

// ─── GET /api/resume-builder/:id ──────────────────────────────────
exports.getById = async (req, res, next) => {
  const resume = await BuiltResume.findOne({ _id: req.params.id, userId: req.user._id });
  if (!resume) return next(new AppError('Resume not found.', 404));
  res.status(200).json({ success: true, resume });
};

// ─── POST /api/resume-builder ─────────────────────────────────────
// Starts an empty resume, or one filled from an uploaded resume (resumeId).
exports.create = async (req, res, next) => {
  if (await BuiltResume.countDocuments({ userId: req.user._id }) >= MAX_PER_USER) {
    return next(new AppError(`You can keep up to ${MAX_PER_USER} resumes. Delete one first.`, 400));
  }

  let content = { fullName: req.user.name, email: req.user.email };
  let title = 'My Resume';
  let truncated = false;

  if (req.body.resumeId) {
    const source = await Resume.findOne({ _id: String(req.body.resumeId), userId: req.user._id });
    if (!source) return next(new AppError('Resume not found.', 404));
    if (!source.extractedText) {
      return next(new AppError('This file has no readable text. Upload a PDF or Word file that is not a scan.', 400));
    }

    try {
      content = await extractResumeContent(source.extractedText);
    } catch (err) {
      logger.error(`Resume import failed: ${err.message}`);
      return next(new AppError('AI could not read the resume right now. Please try again.', 502));
    }
    title = source.originalName.replace(/\.[^.]+$/, '') || title;
    truncated = source.extractedText.length >= MAX_RESUME_CHARS;
  }

  const resume = await BuiltResume.create({
    title: title.slice(0, 100),
    ...pickDesign(req.body),
    content: cleanContent(content),
    userId: req.user._id,
  });

  res.status(201).json({ success: true, resume, truncated });
};

// ─── PUT /api/resume-builder/:id ──────────────────────────────────
exports.update = async (req, res, next) => {
  const resume = await BuiltResume.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    {
      ...pickDesign(req.body),
      ...(req.body.content !== undefined && { content: cleanContent(req.body.content) }),
    },
    { returnDocument: 'after', runValidators: true }
  ).select('-content');
  if (!resume) return next(new AppError('Resume not found.', 404));
  res.status(200).json({ success: true, resume });
};

// ─── DELETE /api/resume-builder/:id ───────────────────────────────
exports.remove = async (req, res, next) => {
  const resume = await BuiltResume.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!resume) return next(new AppError('Resume not found.', 404));
  res.status(200).json({ success: true, message: 'Resume deleted.' });
};
