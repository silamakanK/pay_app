class AppError extends Error {
  constructor(message, status = 400, details = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
  }
}

const notFound = (message = 'Resource not found') => new AppError(message, 404);
const unauthorized = (message = 'Unauthorized') => new AppError(message, 401);
const forbidden = (message = 'Forbidden') => new AppError(message, 403);
const badRequest = (message = 'Bad request', details = null) =>
  new AppError(message, 400, details);

module.exports = {
  AppError,
  notFound,
  unauthorized,
  forbidden,
  badRequest,
};
