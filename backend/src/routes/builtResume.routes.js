const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { aiLimiter } = require('../middleware/rateLimits');
const { getAll, getById, create, update, remove } = require('../controllers/builtResume.controller');

router.use(protect);

router.get('/', getAll);
// Only importing an uploaded resume uses the AI
router.post('/', (req, res, next) => (req.body.resumeId ? aiLimiter(req, res, next) : next()), create);
router.get('/:id', getById);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
