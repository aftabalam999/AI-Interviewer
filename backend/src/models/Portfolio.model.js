const mongoose = require('mongoose');

const { THEMES } = require('../services/portfolioLook.service');

// A personal website made from a resume, public at /p/<slug> once published.
const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      match: [/^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/, 'The address needs 3 to 40 lowercase letters, numbers or hyphens, and cannot start or end with a hyphen'],
    },
    theme: {
      type: String,
      enum: Object.keys(THEMES),
      default: 'velvet',
    },
    accentColor: {
      type: String,
      match: /^#[0-9a-f]{6}$/i,
      default: THEMES.velvet,
    },
    // Always the output of cleanContent() in resumeContent.service.js
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    published: { type: Boolean, default: false },
    // What visitors may see. Private details stay hidden unless switched on.
    showEmail: { type: Boolean, default: true },
    showPhone: { type: Boolean, default: false },
    showPhoto: { type: Boolean, default: false },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);
