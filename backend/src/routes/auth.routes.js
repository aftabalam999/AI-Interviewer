const express = require('express');
const router = express.Router();

const {
  googleAuth,
  googleCallback,
  refreshToken,
  getMe,
  logout,
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);
router.post('/refresh', refreshToken);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;
