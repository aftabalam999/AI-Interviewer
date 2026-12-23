const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  updateProfile,
  getDashboard,
} = require('../controllers/user.controller');

router.use(protect); // all user routes are protected

router.put('/profile', updateProfile);
router.get('/dashboard', getDashboard);

module.exports = router;
