/**
 * services/resumeImport.service.js — editable content from a user's resume.
 * Shared by the resume builder and the portfolio.
 */

const Resume = require('../models/Resume.model');
const BuiltResume = require('../models/BuiltResume.model');
const AppError = require('../utils/AppError');
const aiError = require('../utils/aiError');
const logger = require('../config/logger');
const { extractResumeContent } = require('./ai.service');
const { MAX_RESUME_CHARS } = require('./textExtraction.service');

/** Reads an uploaded resume with the AI, once: the result is kept for the next time. */
const importUploadedResume = async (resumeId, userId) => {
  const source = await Resume.findOne({ _id: String(resumeId), userId });
  if (!source) throw new AppError('Resume not found.', 404);
  if (!source.extractedText) {
    throw new AppError('This file has no readable text. Upload a PDF or Word file that is not a scan.', 400);
  }

  let { content } = source;
  if (!content) {
    try {
      content = await extractResumeContent(source.extractedText);
    } catch (err) {
      logger.error(`Resume import failed: ${err.message}`);
      throw aiError(err, 'AI could not read the resume right now. Please try again.');
    }
    await Resume.updateOne({ _id: source._id }, { content });
  }
  return {
    content,
    title: source.originalName.replace(/\.[^.]+$/, ''),
    truncated: source.extractedText.length >= MAX_RESUME_CHARS,
  };
};

/** Copies a resume from the builder; its content is already structured. */
const importBuiltResume = async (builtResumeId, userId) => {
  const source = await BuiltResume.findOne({ _id: String(builtResumeId), userId });
  if (!source) throw new AppError('Resume not found.', 404);
  return { content: source.content, title: source.title, truncated: false };
};

module.exports = { importUploadedResume, importBuiltResume };
