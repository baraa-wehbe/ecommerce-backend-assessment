import { AppError } from '../errors/AppError.js';

export const validate = (schema, target = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[target], {
    abortEarly: false,
    convert: true,
    stripUnknown: true
  });

  if (error) {
    return next(new AppError(
      400,
      'Validation failed',
      error.details.map((detail) => ({
        message: detail.message,
        path: detail.path.join('.')
      }))
    ));
  }

  if (target === 'query') {
    for (const key of Object.keys(req.query)) {
      delete req.query[key];
    }

    Object.assign(req.query, value);
  } else {
    req[target] = value;
  }

  next();
};
