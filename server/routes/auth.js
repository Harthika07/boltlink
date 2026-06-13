const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validate');

// @route   POST api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', validateRegister, authController.registerUser);

// @route   POST api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', validateLogin, authController.loginUser);

module.exports = router;
