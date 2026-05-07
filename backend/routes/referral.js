const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const referralController = require('../controllers/referralController');

// Public — validate a referral code before registration
router.get('/validate/:code', referralController.validate);

// Protected — logged-in user only
router.get('/my-code',       protect, referralController.getMyCode);
router.get('/my-stats',      protect, referralController.getMyStats);      // ← NEW
router.get('/my-referrals',  protect, referralController.getMyReferrals);  // ← NEW

module.exports = router;