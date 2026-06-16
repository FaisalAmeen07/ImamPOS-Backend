import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many authentication attempts' },
});

export const validate = (schema) => async (req, res, next) => {
  try {
    const value = await schema.validate(
      { body: req.body, query: req.query, params: req.params },
      { abortEarly: false, stripUnknown: true }
    );
    req.body = value.body ?? req.body;
    req.query = value.query ?? req.query;
    req.params = value.params ?? req.params;
    next();
  } catch (err) {
    err.name = 'ValidationError';
    err.errors = err.inner?.map((e) => ({ field: e.path, message: e.message })) || [];
    next(err);
  }
};
