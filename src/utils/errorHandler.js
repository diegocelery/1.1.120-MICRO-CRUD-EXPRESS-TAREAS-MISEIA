const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

class AppError extends Error {
  constructor(message, statusCode, error = null, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.error = error || ERROR_CODES.INTERNAL_SERVER_ERROR;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

const errorHandler = (err, req, res, next) => {
  const timestamp = new Date().toISOString();
  const path = req.originalUrl;

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.error,
      message: err.message,
      ...(err.details && { details: err.details }),
      timestamp,
      path,
    });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message,
      value: e.value,
    }));
    return res.status(HTTP_STATUS.UNPROCESSABLE_ENTITY).json({
      success: false,
      error: ERROR_CODES.VALIDATION_ERROR,
      message: 'Request validation failed',
      details: { errors },
      timestamp,
      path,
    });
  }

  if (err.name === 'CastError') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: ERROR_CODES.VALIDATION_ERROR,
      message: 'Invalid ID format',
      timestamp,
      path,
    });
  }

  if (err.code === 11000) {
    return res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      error: ERROR_CODES.CONFLICT,
      message: 'Duplicate field value',
      details: { field: Object.keys(err.keyPattern)[0] },
      timestamp,
      path,
    });
  }

  console.error('Unhandled error:', err);
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    success: false,
    error: ERROR_CODES.INTERNAL_SERVER_ERROR,
    message: 'Internal server error',
    timestamp,
    path,
  });
};

module.exports = {
  AppError,
  errorHandler,
};
