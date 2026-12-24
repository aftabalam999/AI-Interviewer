const multer = require('multer');
const AppError = require('../utils/AppError');

// The first bytes of each allowed kind of file. The type a browser sends along
// can be anything, so it only decides which of these to look for.
const SIGNATURES = {
  'application/pdf': '%PDF-',
  'application/msword': '\xD0\xCF\x11\xE0',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'PK\x03\x04',
};

const isReallyA = (mimeType, buffer) => {
  const start = buffer.subarray(0, 1024).toString('latin1');
  // A PDF may have a few bytes in front of its signature
  return mimeType === 'application/pdf' ? start.includes(SIGNATURES[mimeType]) : start.startsWith(SIGNATURES[mimeType]);
};

const receive = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => (Object.hasOwn(SIGNATURES, file.mimetype)
    ? cb(null, true)
    : cb(new AppError('Only PDF and Word documents are allowed.', 400))),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single('resume');

const checkContent = (req, res, next) => {
  if (!req.file) return next(new AppError('Please upload a file.', 400));
  if (!isReallyA(req.file.mimetype, req.file.buffer)) {
    return next(new AppError('This file is damaged or is not really a PDF or Word document.', 400));
  }
  next();
};

module.exports = { receiveResume: [receive, checkContent], isReallyA };
