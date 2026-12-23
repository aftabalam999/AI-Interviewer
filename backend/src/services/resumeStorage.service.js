/**
 * services/resumeStorage.service.js
 * Removes uploaded resume files from Cloudinary so that deleting a resume or
 * an account also deletes the personal document behind it.
 */

const cloudinary = require('../config/cloudinary');
const logger = require('../config/logger');

const deleteResumeFiles = async (resumes) => {
  await Promise.all(resumes.map(async ({ publicId }) => {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
    } catch (err) {
      logger.error(`Could not delete resume file ${publicId}: ${err.message || err}`);
    }
  }));
};

module.exports = { deleteResumeFiles };
