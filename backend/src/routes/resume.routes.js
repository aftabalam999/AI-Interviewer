const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { receiveResume } = require('../middleware/upload.middleware');
const { aiLimiter } = require('../middleware/rateLimits');
const {
  checkResumeLimit,
  uploadResume,
  getMyResumes,
  getResumeFile,
  deleteResume,
  setDefaultResume,
  parseResume,
} = require('../controllers/resume.controller');

router.use(protect);

router.post('/upload', checkResumeLimit, receiveResume, uploadResume);
router.get('/', getMyResumes);
router.get('/:id/file', getResumeFile);
router.delete('/:id', deleteResume);
router.patch('/:id/default', setDefaultResume);
router.post('/:id/parse', aiLimiter, parseResume);

module.exports = router;
