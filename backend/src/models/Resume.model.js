const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String, // Cloudinary public_id for deletion
      required: true,
    },
    storageType: {
      type: String, // see services/resumeStorage.service.js
      enum: ['upload', 'authenticated'],
      default: 'upload',
    },
    fileSize: {
      type: Number, // in bytes
    },
    mimeType: {
      type: String,
      enum: ['application/pdf', 'application/msword',
             'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    },
    extractedText: {
      type: String, // Raw text extracted from PDF/doc
      default: null,
    },
    content: {
      type: mongoose.Schema.Types.Mixed, // the same for the resume builder, once the AI has read it
      default: null,
    },
    parsedData: {
      type: mongoose.Schema.Types.Mixed, // Structured JSON from AI parser
      default: null,
    },
    isParsed: {
      type: Boolean,
      default: false,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    parseStatus: {
      type: String,
      enum: ['pending', 'parsed', 'failed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
    // Where the file is and what it says never leave the server with a list
    toJSON: {
      transform: (doc, ret) => {
        for (const key of ['fileUrl', 'publicId', 'storageType', 'extractedText', 'content']) delete ret[key];
        return ret;
      },
    },
  }
);

// Ensure only one default resume per user
resumeSchema.pre('save', async function () {
  if (this.isDefault) {
    await this.constructor.updateMany(
      { userId: this.userId, _id: { $ne: this._id } },
      { isDefault: false }
    );
  }
});

module.exports = mongoose.model('Resume', resumeSchema);
