
const { body, validationResult } = require('express-validator');

const validateIncident = [
  body('serviceName')
    .trim()
    .notEmpty()
    .withMessage('Service name is required')
    .isLength({ max: 100 })
    .withMessage('Service name cannot exceed 100 characters'),

  body('environment')
    .isIn(['production', 'staging', 'development'])
    .withMessage('Invalid environment'),

  body('errorRate')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Error rate must be between 0 and 100'),

  body('threshold')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Threshold must be between 0 and 100'),

  body('message')
    .trim()
    .notEmpty()
    .withMessage('Incident message is required')
    .isLength({ max: 500 })
    .withMessage('Message cannot exceed 500 characters'),

  body('timestamp')
    .isISO8601()
    .withMessage('A valid ISO timestamp is required'),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Incident validation failed',
        errors: errors.array()
      });
    }

    next();
  }
];

module.exports = validateIncident;
