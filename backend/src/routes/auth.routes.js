const express = require('express');
const router = express.Router();

const {
  googleAuth,
  googleCallback,
  refreshToken,
  getMe,
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);
router.post('/refresh', refreshToken);
router.get('/me', protect, getMe);

module.exports = router;
