const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getAll, getById, create, update, remove } = require('../controllers/builtResume.controller');

router.use(protect);

router.get('/', getAll);
router.post('/', create);
router.get('/:id', getById);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
