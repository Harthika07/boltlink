const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

// @route   GET api/analytics/public/:shortCode
// @desc    Get public total clicks and dates
// @access  Public
router.get('/public/:shortCode', analyticsController.getPublicStats);

// @route   GET api/analytics/:urlId
// @desc    Get complete click breakdown for a specific URL
// @access  Private
router.get('/:urlId', auth, analyticsController.getAnalytics);

module.exports = router;
