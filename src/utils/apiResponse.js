export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const serialize = (data) => JSON.parse(
  JSON.stringify(data, (_, value) => (typeof value === 'bigint' ? Number(value) : value))
);

export const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({ success: true, message, data: serialize(data) });
};

export const paginatedResponse = (res, data, pagination, message = 'Success') => {
  res.status(200).json({ success: true, message, data: serialize(data), pagination: serialize(pagination) });
};
