const { AppError } = require('../utils/errors');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error('[error]', err);

  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      details: err.details || undefined,
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
