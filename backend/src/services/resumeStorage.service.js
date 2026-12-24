/**
 * services/resumeStorage.service.js — uploaded resume files on Cloudinary.
 *
 * Files are stored as "authenticated": without a signature made on this server
 * nobody can open them, not even with the address. Files from before this was
 * introduced have the storage type "upload" and stay readable by their address.
 */

const cloudinary = require('../config/cloudinary');
const logger = require('../config/logger');

const FOLDER = 'ai-interview/resumes';

const saveResumeFile = (buffer, originalName) => new Promise((resolve, reject) => {
  cloudinary.uploader.upload_stream({
    folder: FOLDER,
    resource_type: 'raw',
    type: 'authenticated',
    filename_override: originalName,
    use_filename: true,
    unique_filename: true,
  }, (err, file) => (err ? reject(new Error(err.message)) : resolve(file))).end(buffer);
});

/** Reads a file back, to pass it on to somebody who may see it. */
const readResumeFile = async ({ publicId, fileUrl, storageType }) => {
  // The download API instead of the usual address: Cloudinary refuses to deliver PDFs from there
  const url = storageType === 'authenticated'
    ? cloudinary.utils.private_download_url(publicId, '', {
      resource_type: 'raw', type: 'authenticated', expires_at: Math.floor(Date.now() / 1000) + 60,
    })
    : fileUrl;
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`file download returned ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
};

/** Deleting a resume or an account also deletes the personal document behind it. */
const deleteResumeFiles = async (resumes) => {
  await Promise.all(resumes.map(async ({ publicId, storageType }) => {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'raw', type: storageType || 'upload', invalidate: true });
    } catch (err) {
      logger.error(`Could not delete resume file ${publicId}: ${err.message || err}`);
    }
  }));
};

module.exports = { saveResumeFile, readResumeFile, deleteResumeFiles };
