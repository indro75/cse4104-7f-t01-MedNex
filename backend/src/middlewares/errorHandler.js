const config = require('../config/env');

/**
 * 404 Not Found Middleware
 */
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.method} ${req.originalUrl}`,
    disclaimer: config.medicalDisclaimer
  });
}

/**
 * Global Error Handler Middleware
 * Safely handles malformed JSON, input validation errors, auth failures,
 * PostgreSQL database exceptions, and unexpected runtime errors without crashing.
 */
function globalErrorHandler(err, req, res, next) {
  // 1. Malformed JSON payload from express.json()
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON syntax in request body.',
      disclaimer: config.medicalDisclaimer
    });
  }

  // 2. Payload too large
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request payload exceeds the maximum allowed size.',
      disclaimer: config.medicalDisclaimer
    });
  }

  // 3. JWT authentication errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
      disclaimer: config.medicalDisclaimer
    });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Authentication token has expired.',
      expired: true,
      disclaimer: config.medicalDisclaimer
    });
  }

  // 4. PostgreSQL constraint & connection error translation
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';

  if (err.code === '23505') {
    statusCode = 409;
    message = err.message || 'Duplicate entry violates a unique constraint.';
  } else if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced parent record does not exist (foreign key violation).';
  } else if (err.code === '23502' || err.code === '23514' || err.code === '22P02') {
    statusCode = 400;
    message = `Invalid data input for database schema: ${err.message}`;
  } else if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.code === '28P01') {
    statusCode = 503;
    message = 'Database service is temporarily unavailable.';
  }

  if (config.nodeEnv !== 'test') {
    console.error(`[Error ${statusCode}] ${message}`, statusCode >= 500 ? err.stack : '');
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(Array.isArray(err.errors) && { errors: err.errors }),
    ...(config.nodeEnv === 'development' && statusCode >= 500 && { stack: err.stack }),
    disclaimer: config.medicalDisclaimer
  });
}

module.exports = {
  notFoundHandler,
  globalErrorHandler
};
