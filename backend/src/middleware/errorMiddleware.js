const AppError = require('../errors/AppError');
const logger = require('../lib/logger');

function notFoundHandler(req, res, next) {
  next(new AppError(`Route ${req.originalUrl} not found`, 404, 'NOT_FOUND'));
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  logger.error({ err, path: req.originalUrl, code }, 'Request failed');
  res.status(statusCode).json({
    code,
    message: err.message || 'Internal Server Error',
    ...(err.meta ? { meta: err.meta } : {}),
  });
}

module.exports = { notFoundHandler, errorHandler };
