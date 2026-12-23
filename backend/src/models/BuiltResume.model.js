const mongoose = require('mongoose');

const TEMPLATES = ['classic', 'modern', 'sidebar', 'compact'];

// A resume written in the resume builder. Uploaded files live in Resume.
const builtResumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    template: {
      type: String,
      enum: TEMPLATES,
      default: 'classic',
    },
    accentColor: {
      type: String,
      match: /^#[0-9a-f]{6}$/i,
      default: '#4f46e5',
    },
    // Always the output of cleanContent() in resumeContent.service.js
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('BuiltResume', builtResumeSchema);
module.exports.TEMPLATES = TEMPLATES;
