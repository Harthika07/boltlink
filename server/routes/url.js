const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const urlController = require('../controllers/urlController');
const auth = require('../middleware/auth');
const { validateUrl } = require('../middleware/validate');

// Set up Multer for CSV bulk uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  }
});

// Create uploads directory if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (file.mimetype === 'text/csv' || path.extname(file.originalname).toLowerCase() === '.csv') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// Public redirect (must be before or after other routes, but has distinct prefix /r/)
// @route   GET api/url/r/:shortCode
// @desc    Redirect to original URL
// @access  Public
router.get('/r/:shortCode', urlController.redirectUrl);

// Public password validation
// @route   POST api/url/check-password/:shortCode
// @desc    Validate password for protected links
// @access  Public
router.post('/check-password/:shortCode', urlController.checkPassword);

// PROTECTED ROUTES

// @route   POST api/url/shorten
// @desc    Shorten URL
// @access  Private
router.post('/shorten', auth, validateUrl, urlController.shortenUrl);

// @route   GET api/url/my-urls
// @desc    Get all URLs for user
// @access  Private
router.get('/my-urls', auth, urlController.getMyUrls);

// @route   PUT api/url/:id
// @desc    Update original URL
// @access  Private
router.put('/:id', auth, validateUrl, urlController.updateUrl);

// @route   DELETE api/url/:id
// @desc    Delete URL and associated Clicks
// @access  Private
router.delete('/:id', auth, urlController.deleteUrl);

// @route   GET api/url/qr/:shortCode
// @desc    Generate QR code for redirect url
// @access  Private
router.get('/qr/:shortCode', auth, urlController.getQRCode);

// @route   POST api/url/check-health/:id
// @desc    Ping target URL and get status
// @access  Private
router.post('/check-health/:id', auth, urlController.checkHealth);

// @route   POST api/url/bulk-shorten
// @desc    Shorten URLs from uploaded CSV
// @access  Private
router.post('/bulk-shorten', auth, upload.single('file'), urlController.bulkShorten);

module.exports = router;
