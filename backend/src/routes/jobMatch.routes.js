const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { aiLimiter } = require('../middleware/rateLimits');
const {
  getAll, getById, create, createCoverLetter, updateCoverLetter, remove,
} = require('../controllers/jobMatch.controller');

router.use(protect);

router.get('/', getAll);
router.post('/', aiLimiter, create);
router.get('/:id', getById);
router.delete('/:id', remove);
router.post('/:id/cover-letter', aiLimiter, createCoverLetter);
router.put('/:id/cover-letter', updateCoverLetter);

module.exports = router;
