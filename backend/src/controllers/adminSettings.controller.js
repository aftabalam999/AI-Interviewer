/**
 * controllers/adminSettings.controller.js
 *
 * Implements Platform Global Settings Configurations.
 * Saves and updates AI model configs, Storage providers, JWT expiries and Module Feature Flags.
 */

const SystemSetting = require('../models/SystemSetting.model');
const { audit }     = require('../utils/audit');

// Stored secrets never leave the server. The panel shows this mask instead, and
// sending the mask back means "keep the current value".
const MASK = '********';
const SECRET_PATHS = [
  'security.apiKeys.groq',
  'security.apiKeys.stripe',
  'storage.cloudinary.apiKey',
  'storage.cloudinary.apiSecret',
  'storage.aws.accessKey',
  'storage.aws.secretKey',
];

const maskSecrets = (settings) => {
  const masked = settings.toObject();
  for (const path of SECRET_PATHS) {
    const keys = path.split('.');
    const last = keys.pop();
    const parent = keys.reduce((obj, key) => obj?.[key], masked);
    if (parent?.[last]) parent[last] = MASK;
  }
  return masked;
};

const isNewSecret = (value) => typeof value === 'string' && value !== MASK;

const numberOr = (value, fallback) => {
  const num = Number(value);
  return value !== '' && value !== null && Number.isFinite(num) ? num : fallback;
};

// Fetch settings (with auto-seed fallback)
const getOrCreateSettings = async () => {
  let settings = await SystemSetting.findOne();
  if (!settings) {
    settings = await SystemSetting.create({
      general: {
        appName: 'AI Interviewer',
        logo: '',
        theme: 'dark',
        maintenanceMode: false,
        supportEmail: 'support@interview.ai',
        supportPhone: '+1 (555) 019-2834',
        socialLinks: { github: '', twitter: '', linkedin: '' },
      },
      security: {
        jwtExpiry: '7d',
        apiKeys: { groq: '', stripe: '' },
        rateLimits: { windowMs: 15 * 60 * 1000, maxRequests: 100 },
      },
      ai: {
        model: process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
        temperature: 0.5,
        maxTokens: 1024,
      },
      storage: {
        provider: 'local',
        cloudinary: { cloudName: '', apiKey: '', apiSecret: '' },
        aws: { bucket: '', region: '', accessKey: '', secretKey: '' },
      },
      featureFlags: {
        enableATS: true,
        enableCoach: true,
      },
    });
  }
  return settings;
};

// ─── GET /api/admin/settings ───────────────────────────────────────
exports.getSettings = async (req, res) => {
  const settings = await getOrCreateSettings();
  res.status(200).json({ success: true, settings: maskSecrets(settings) });
};

// ─── PATCH /api/admin/settings ─────────────────────────────────────
exports.saveSettings = async (req, res) => {
  const settings = await getOrCreateSettings();

  const { general, security, ai, storage, featureFlags } = req.body;

  // Merge general settings
  if (general) {
    if (general.appName !== undefined)         settings.general.appName         = general.appName;
    if (general.logo !== undefined)            settings.general.logo            = general.logo;
    if (general.theme !== undefined)           settings.general.theme           = general.theme;
    if (general.maintenanceMode !== undefined)  settings.general.maintenanceMode  = general.maintenanceMode;
    if (general.supportEmail !== undefined)    settings.general.supportEmail    = general.supportEmail;
    if (general.supportPhone !== undefined)    settings.general.supportPhone    = general.supportPhone;
    if (general.socialLinks) {
      if (general.socialLinks.github !== undefined)   settings.general.socialLinks.github   = general.socialLinks.github;
      if (general.socialLinks.twitter !== undefined)   settings.general.socialLinks.twitter   = general.socialLinks.twitter;
      if (general.socialLinks.linkedin !== undefined)  settings.general.socialLinks.linkedin  = general.socialLinks.linkedin;
    }
  }

  // Merge security configs
  if (security) {
    if (security.jwtExpiry !== undefined) settings.security.jwtExpiry = security.jwtExpiry;
    if (security.apiKeys) {
      if (isNewSecret(security.apiKeys.groq))      settings.security.apiKeys.groq      = security.apiKeys.groq;
      if (isNewSecret(security.apiKeys.stripe))    settings.security.apiKeys.stripe    = security.apiKeys.stripe;
    }
    if (security.rateLimits) {
      if (security.rateLimits.windowMs !== undefined)    settings.security.rateLimits.windowMs    = security.rateLimits.windowMs;
      if (security.rateLimits.maxRequests !== undefined) settings.security.rateLimits.maxRequests = security.rateLimits.maxRequests;
    }
  }

  // Merge AI parameters
  if (ai) {
    if (ai.model !== undefined)       settings.ai.model       = ai.model;
    if (ai.temperature !== undefined) settings.ai.temperature = numberOr(ai.temperature, 0.5);
    if (ai.maxTokens !== undefined)   settings.ai.maxTokens   = parseInt(ai.maxTokens) || 1024;
  }

  // Merge Storage config
  if (storage) {
    if (storage.provider !== undefined) settings.storage.provider = storage.provider;
    if (storage.cloudinary) {
      if (storage.cloudinary.cloudName !== undefined) settings.storage.cloudinary.cloudName = storage.cloudinary.cloudName;
      if (isNewSecret(storage.cloudinary.apiKey))    settings.storage.cloudinary.apiKey    = storage.cloudinary.apiKey;
      if (isNewSecret(storage.cloudinary.apiSecret)) settings.storage.cloudinary.apiSecret = storage.cloudinary.apiSecret;
    }
    if (storage.aws) {
      if (storage.aws.bucket !== undefined)    settings.storage.aws.bucket    = storage.aws.bucket;
      if (storage.aws.region !== undefined)    settings.storage.aws.region    = storage.aws.region;
      if (isNewSecret(storage.aws.accessKey)) settings.storage.aws.accessKey = storage.aws.accessKey;
      if (isNewSecret(storage.aws.secretKey)) settings.storage.aws.secretKey = storage.aws.secretKey;
    }
  }

  // Merge Feature Flags
  if (featureFlags) {
    if (featureFlags.enableATS !== undefined)     settings.featureFlags.enableATS     = featureFlags.enableATS;
    if (featureFlags.enableCoach !== undefined)   settings.featureFlags.enableCoach   = featureFlags.enableCoach;
  }

  await settings.save();
  await audit(req, { action: 'settings_updated', details: `${req.admin.email} updated the system settings.` });

  res.status(200).json({ success: true, settings: maskSecrets(settings) });
};
