const AppError = require('../errors/AppError');

function validateRequest(schemaMap) {
  return (req, res, next) => {
    try {
      if (schemaMap.body) {
        req.body = schemaMap.body.parse(req.body);
      }
      if (schemaMap.query) {
        req.query = schemaMap.query.parse(req.query);
      }
      if (schemaMap.params) {
        req.params = schemaMap.params.parse(req.params);
      }
      next();
    } catch (error) {
      const details = error.errors?.map((item) => ({ path: item.path, message: item.message }));
      next(new AppError('Validation failed', 422, 'VALIDATION_ERROR', details));
    }
  };
}

module.exports = validateRequest;
