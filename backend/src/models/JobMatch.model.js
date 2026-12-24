const mongoose = require('mongoose');

// How well a resume fits a job, and what to do about the gaps.
const jobMatchSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobTitle: { type: String, required: [true, 'Job title is required'], trim: true, maxlength: 200 },
    company: { type: String, trim: true, maxlength: 200, default: '' },
    jobDescription: {
      type: String,
      required: [true, 'Job description is required'],
      minlength: [50, 'Paste at least 50 characters of the job description'],
      maxlength: [5000, 'Job description cannot exceed 5000 characters'],
    },
    // The resume that was compared; one of the two ids is set
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', default: null },
    builtResumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'BuiltResume', default: null },
    resumeName: { type: String, default: '' },
    resumeText: { type: String, required: true }, // kept, so the letter matches the analysis

    score: { type: Number, min: 0, max: 100, required: true },
    summary: { type: String, default: '' },
    requirements: [{
      _id: false,
      name: String,
      mustHave: Boolean,
      status: { type: String, enum: ['met', 'partial', 'missing'] },
      evidence: String, // words from the resume
      advice: String,
    }],
    rewrites: [{ _id: false, current: String, improved: String, reason: String }],
    coverLetter: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('JobMatch', jobMatchSchema);
