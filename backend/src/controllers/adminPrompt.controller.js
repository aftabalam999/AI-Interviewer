/**
 * controllers/adminPrompt.controller.js
 *
 * Implements Prompt Management Controllers:
 *   - Fetches and updates active AI prompt contents
 *   - Auto-seeds baseline defaults on first launch (self-healing)
 *   - Appends version history updates
 *   - Restores previous version snapshots
 */

const SystemPrompt = require('../models/SystemPrompt.model');
const AppError     = require('../utils/AppError');
const { audit }    = require('../utils/audit');
const { PROMPTS, missingPlaceholders } = require('../services/promptDefaults');

// Create missing prompts and repair ones that can no longer work. Older versions
// seeded scoring prompts without the question/answer placeholders, which made the
// AI grade answers it never saw. The old text stays in the version history.
const syncPrompts = async () => {
  for (const [category, def] of Object.entries(PROMPTS)) {
    const { name, description, content } = def;
    const doc = await SystemPrompt.findOne({ category });
    if (!doc) {
      await SystemPrompt.updateOne(
        { category },
        { $setOnInsert: { name, description, content, version: 1, history: [] } },
        { upsert: true }
      );
    } else if (missingPlaceholders(category, doc.content).length) {
      doc.history.push({
        version: doc.version,
        content: doc.content,
        changeReason: 'Replaced automatically: required placeholders were missing',
      });
      Object.assign(doc, { name, description, content, version: doc.version + 1 });
      await doc.save();
    }
  }
};

const placeholderError = (category, content) => {
  const missing = missingPlaceholders(category, content);
  return missing.length
    ? new AppError(`This prompt must contain: ${missing.map((k) => `\${${k}}`).join(', ')}`, 400)
    : null;
};

// ─── GET /api/admin/prompts ────────────────────────────────────────
exports.getAllPrompts = async (req, res) => {
  // Ensure default prompts exist
  await syncPrompts();

  const prompts = await SystemPrompt.find({ category: { $in: Object.keys(PROMPTS) } }).sort('name').populate({ path: 'lastUpdatedBy', select: 'name email' });
  res.status(200).json({ success: true, data: prompts });
};

// ─── GET /api/admin/prompts/:id ────────────────────────────────────
exports.getPromptById = async (req, res, next) => {
  const prompt = await SystemPrompt.findById(req.params.id)
    .populate({ path: 'lastUpdatedBy', select: 'name email' })
    .populate({ path: 'history.updatedBy', select: 'name email' });
    
  if (!prompt) return next(new AppError('Prompt category not found.', 404));
  res.status(200).json({ success: true, prompt });
};

// ─── PATCH /api/admin/prompts/:id ──────────────────────────────────
exports.updatePrompt = async (req, res, next) => {
  const { content, changeReason } = req.body;

  if (typeof content !== 'string' || !content.trim()) {
    return next(new AppError('Prompt content cannot be empty.', 400));
  }

  const prompt = await SystemPrompt.findById(req.params.id);
  if (!prompt) return next(new AppError('Prompt category not found.', 404));

  const invalid = placeholderError(prompt.category, content);
  if (invalid) return next(invalid);

  // Push current version into history log
  const prevHistoryItem = {
    version: prompt.version,
    content: prompt.content,
    changeReason: changeReason || 'Modified via Prompt Editor',
    updatedBy: req.admin._id,
    updatedAt: new Date(),
  };

  prompt.history.push(prevHistoryItem);
  prompt.content = content;
  prompt.version += 1;
  prompt.lastUpdatedBy = req.admin._id;

  await prompt.save();
  await audit(req, { action: 'prompt_updated', details: `${req.admin.email} updated the "${prompt.name}" prompt to v${prompt.version}.` });

  res.status(200).json({ success: true, prompt });
};

// ─── POST /api/admin/prompts/:id/restore ───────────────────────────
exports.restorePromptVersion = async (req, res, next) => {
  const { targetVersion } = req.body;

  if (!targetVersion) {
    return next(new AppError('Target version number is required.', 400));
  }

  const prompt = await SystemPrompt.findById(req.params.id);
  if (!prompt) return next(new AppError('Prompt category not found.', 404));

  // Search history log for the target version
  const historicItem = prompt.history.find(h => h.version === parseInt(targetVersion));
  // Check if current matches
  if (prompt.version === parseInt(targetVersion)) {
    return next(new AppError('Target version is already the active version.', 400));
  }

  if (!historicItem) {
    return next(new AppError('Specified version not found in history logs.', 404));
  }

  const invalid = placeholderError(prompt.category, historicItem.content);
  if (invalid) return next(invalid);

  // Push current active content into history
  const activeHistory = {
    version: prompt.version,
    content: prompt.content,
    changeReason: `Reverted active prompt back to version v${targetVersion}`,
    updatedBy: req.admin._id,
    updatedAt: new Date(),
  };
  prompt.history.push(activeHistory);

  // Restore content
  prompt.content = historicItem.content;
  prompt.version += 1;
  prompt.lastUpdatedBy = req.admin._id;

  await prompt.save();
  await audit(req, { action: 'prompt_restored', details: `${req.admin.email} restored the "${prompt.name}" prompt to v${targetVersion}.` });

  res.status(200).json({
    success: true,
    message: `Successfully restored prompt to version v${targetVersion}. Current active version is now v${prompt.version}`,
    prompt
  });
};
