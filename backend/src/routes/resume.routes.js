const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const { aiLimiter } = require('../middleware/rateLimits');
const {
  checkResumeLimit,
  uploadResume,
  getMyResumes,
  deleteResume,
  setDefaultResume,
  parseResume,
  chunkPreview,
} = require('../controllers/resume.controller');

router.use(protect);

router.post('/upload', aiLimiter, checkResumeLimit, upload.single('resume'), uploadResume);
// Debug only: inspect chunker output
if (process.env.NODE_ENV !== 'production') router.post('/chunk-preview', chunkPreview);
router.get('/', getMyResumes);
router.delete('/:id', deleteResume);
router.patch('/:id/default', setDefaultResume);
router.post('/:id/parse', aiLimiter, parseResume);

module.exports = router;
