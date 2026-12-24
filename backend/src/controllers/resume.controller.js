const Resume = require('../models/Resume.model');
const AppError = require('../utils/AppError');
const { parseResumeAndJD } = require('../services/ai.service');
const { extractResumeText } = require('../services/textExtraction.service');
const { saveResumeFile, readResumeFile, deleteResumeFiles } = require('../services/resumeStorage.service');
const aiError = require('../utils/aiError');
const logger = require('../config/logger');

const MAX_RESUMES = 20;

/** Sends the file itself; who may see it has been checked before. */
const sendResumeFile = async (resume, res, next) => {
  let file;
  try {
    file = await readResumeFile(resume);
  } catch (err) {
    logger.error(`Resume file could not be read: ${err.message}`);
    return next(new AppError('The file could not be opened right now. Please try again.', 502));
  }
  const kind = resume.mimeType === 'application/pdf' ? 'inline' : 'attachment';
  res.set({
    'Content-Type': resume.mimeType,
    'Content-Disposition': `${kind}; filename*=UTF-8''${encodeURIComponent(resume.originalName)}`,
    'Cache-Control': 'private, no-store',
  }).send(file);
};
exports.sendResumeFile = sendResumeFile;

// Runs before the file is sent to storage
exports.checkResumeLimit = async (req, res, next) => {
  if (await Resume.countDocuments({ userId: req.user._id }) >= MAX_RESUMES) {
    return next(new AppError(`You can keep up to ${MAX_RESUMES} resumes. Delete one first.`, 400));
  }
  next();
};

// ─── POST /api/resumes/upload ─────────────────────────────────────
exports.uploadResume = async (req, res, next) => {
  const { buffer, size, mimetype } = req.file;
  // Multer reads file names as latin1, which breaks "Résumé" and "आशा"
  const originalName = Buffer.from(req.file.originalname, 'latin1').toString('utf8').slice(0, 200);

  let extractedText = null;
  try {
    extractedText = await extractResumeText(buffer, mimetype);
  } catch (err) {
    logger.error(`Resume text extraction failed: ${err.message}`);
  }

  let file;
  try {
    file = await saveResumeFile(buffer, originalName);
  } catch (err) {
    logger.error(`Resume storage failed: ${err.message}`);
    return next(new AppError('The file could not be stored right now. Please try again.', 502));
  }

  const resume = new Resume({
    userId: req.user._id,
    fileName: file.public_id.split('/').pop(),
    originalName,
    fileUrl: file.secure_url,
    publicId: file.public_id,
    storageType: 'authenticated',
    fileSize: size,
    mimeType: mimetype,
    extractedText,
    parseStatus: extractedText ? 'parsed' : 'failed', // scanned files have no text
    isDefault: !(await Resume.exists({ userId: req.user._id })),
  });
  try {
    await resume.save();
  } catch (err) {
    await deleteResumeFiles([resume]);
    throw err;
  }

  res.status(201).json({ success: true, resume });
};

// ─── GET /api/resumes/:id/file ────────────────────────────────────
exports.getResumeFile = async (req, res, next) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
  if (!resume) return next(new AppError('Resume not found.', 404));
  await sendResumeFile(resume, res, next);
};

// ─── GET /api/resumes ─────────────────────────────────────────────
exports.getMyResumes = async (req, res) => {
  const resumes = await Resume.find({ userId: req.user._id }).sort('-createdAt');
  res.status(200).json({ success: true, count: resumes.length, resumes });
};

// ─── DELETE /api/resumes/:id ──────────────────────────────────────
exports.deleteResume = async (req, res, next) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
  if (!resume) return next(new AppError('Resume not found.', 404));

  await deleteResumeFiles([resume]);
  await resume.deleteOne();

  // Keep a default as long as any resume is left
  if (resume.isDefault) {
    await Resume.findOneAndUpdate({ userId: req.user._id }, { isDefault: true }, { sort: '-createdAt' });
  }

  res.status(200).json({ success: true, message: 'Resume deleted successfully.' });
};

// ─── PATCH /api/resumes/:id/default ──────────────────────────────
exports.setDefaultResume = async (req, res, next) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
  if (!resume) return next(new AppError('Resume not found.', 404));

  resume.isDefault = true;
  await resume.save(); // pre-save hook clears old defaults

  res.status(200).json({ success: true, message: 'Default resume updated.', resume });
};

// ─── POST /api/resumes/:id/parse ──────────────────────────────────
// Re-parse resume with an optional job description for richer context
exports.parseResume = async (req, res, next) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
  if (!resume) return next(new AppError('Resume not found.', 404));

  if (!resume.extractedText) {
    return next(new AppError('No text extracted from this resume. Upload a PDF or Word file that contains text.', 400));
  }

  const jdText = typeof req.body.jobDescription === 'string' ? req.body.jobDescription.slice(0, 5000) : '';

  try {
    const parsedData = await parseResumeAndJD(resume.extractedText, jdText);
    resume.parsedData = parsedData;
    resume.isParsed = true;
    await resume.save();

    res.status(200).json({ success: true, parsedData });
  } catch (err) {
    logger.error(`Resume parsing failed: ${err.message}`);
    return next(aiError(err, 'AI could not parse the resume right now. Please try again.'));
  }
};
