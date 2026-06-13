const { check, validationResult } = require('express-validator');

// Helper middleware to handle validation results
const validateResults = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

const validateRegister = [
  check('name', 'Name is required').notEmpty().trim(),
  check('email', 'Please include a valid email').isEmail().normalizeEmail().trim(),
  check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  validateResults
];

const validateLogin = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail().trim(),
  check('password', 'Password is required').notEmpty(),
  validateResults
];

const validateUrl = [
  check('originalUrl', 'Please enter a valid URL')
    .notEmpty()
    .isURL({
      require_protocol: true,
      protocols: ['http', 'https']
    }),
  validateResults
];

module.exports = {
  validateRegister,
  validateLogin,
  validateUrl
};
