const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { aiLimiter } = require('../middleware/rateLimits');
const { getPublic, getAll, getById, create, update, remove } = require('../controllers/portfolio.controller');

router.get('/public/:slug', getPublic); // no login

router.use(protect);

router.get('/', getAll);
// Only an uploaded resume has to be read by the AI
router.post('/', (req, res, next) => (req.body.resumeId ? aiLimiter(req, res, next) : next()), create);
router.get('/:id', getById);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
