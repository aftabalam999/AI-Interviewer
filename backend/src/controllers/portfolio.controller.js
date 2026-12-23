const crypto = require('crypto');
const Portfolio = require('../models/Portfolio.model');
const User = require('../models/User.model');
const AppError = require('../utils/AppError');
const { pickLook } = require('../services/portfolioLook.service');
const { cleanContent } = require('../services/resumeContent.service');
const { importUploadedResume, importBuiltResume } = require('../services/resumeImport.service');

const MAX_PER_USER = 5;
const EDITABLE = ['theme', 'accentColor', 'published', 'showEmail', 'showPhone', 'showPhoto'];

// "Asha Verma" → "asha-verma-3f9a"; the random part keeps names from clashing
const makeSlug = (name) => {
  const base = (name || '').normalize('NFKD').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '');
  return `${base || 'portfolio'}-${crypto.randomBytes(3).toString('hex')}`;
};

// ─── GET /api/portfolios/public/:slug ─────────────────────────────
// No login. Returns only what the owner chose to show.
exports.getPublic = async (req, res, next) => {
  const notFound = () => next(new AppError('Portfolio not found.', 404));

  const portfolio = await Portfolio.findOne({ slug: req.params.slug.toLowerCase(), published: true });
  if (!portfolio) return notFound();
  const owner = await User.findById(portfolio.userId).select('avatar isActive isBanned');
  if (!owner?.isActive || owner.isBanned) return notFound();

  const { theme, accentColor, content, showEmail, showPhone, showPhoto } = portfolio;
  res.status(200).json({
    success: true,
    portfolio: {
      theme,
      accentColor,
      content: {
        ...content,
        email: showEmail ? content.email : '',
        phone: showPhone ? content.phone : '',
      },
      photo: showPhoto ? owner.avatar : null,
    },
  });
};

// ─── GET /api/portfolios ──────────────────────────────────────────
exports.getAll = async (req, res) => {
  const portfolios = await Portfolio.find({ userId: req.user._id }).sort('-updatedAt').select('-content');
  res.status(200).json({ success: true, portfolios });
};

// ─── GET /api/portfolios/:id ──────────────────────────────────────
exports.getById = async (req, res, next) => {
  const portfolio = await Portfolio.findOne({ _id: req.params.id, userId: req.user._id });
  if (!portfolio) return next(new AppError('Portfolio not found.', 404));
  res.status(200).json({ success: true, portfolio, photo: req.user.avatar });
};

// ─── POST /api/portfolios ─────────────────────────────────────────
// Made from an uploaded resume (resumeId) or one from the builder (builtResumeId),
// in the chosen template (theme) or one that suits the profession
exports.create = async (req, res, next) => {
  const { resumeId, builtResumeId, theme } = req.body;
  if (!resumeId && !builtResumeId) return next(new AppError('Choose a resume first.', 400));

  if (await Portfolio.countDocuments({ userId: req.user._id }) >= MAX_PER_USER) {
    return next(new AppError(`You can keep up to ${MAX_PER_USER} portfolios. Delete one first.`, 400));
  }

  const imported = resumeId
    ? await importUploadedResume(resumeId, req.user._id)
    : await importBuiltResume(builtResumeId, req.user._id);
  const content = cleanContent(imported.content);
  content.fullName = content.fullName || req.user.name;

  const portfolio = await Portfolio.create({
    userId: req.user._id,
    slug: makeSlug(content.fullName),
    ...pickLook(content, theme),
    content,
  });
  res.status(201).json({ success: true, portfolio, truncated: imported.truncated });
};

// ─── PUT /api/portfolios/:id ──────────────────────────────────────
exports.update = async (req, res, next) => {
  const changes = Object.fromEntries(
    EDITABLE.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]])
  );
  if (req.body.content !== undefined) changes.content = cleanContent(req.body.content);
  if (req.body.slug !== undefined) changes.slug = String(req.body.slug).trim().toLowerCase();

  try {
    const portfolio = await Portfolio.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      changes,
      { returnDocument: 'after', runValidators: true }
    ).select('-content');
    if (!portfolio) return next(new AppError('Portfolio not found.', 404));
    res.status(200).json({ success: true, portfolio });
  } catch (err) {
    if (err.code === 11000) return next(new AppError('This address is already taken. Try another one.', 409));
    throw err;
  }
};

// ─── DELETE /api/portfolios/:id ───────────────────────────────────
exports.remove = async (req, res, next) => {
  const portfolio = await Portfolio.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!portfolio) return next(new AppError('Portfolio not found.', 404));
  res.status(200).json({ success: true, message: 'Portfolio deleted.' });
};

exports.makeSlug = makeSlug;
