const { nodeEnv } = require('../config/env');

// Central error handler - keeps error responses consistent and safe for production.
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 && nodeEnv === 'production'
    ? 'Something went wrong. Please try again.'
    : err.message || 'Something went wrong. Please try again.';

  if (nodeEnv !== 'production') {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
}

function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}

module.exports = { errorHandler, notFound };
