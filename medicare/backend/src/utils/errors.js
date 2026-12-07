export class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function errorHandler(err, req, res, _next) {
  if (!err.status) console.error(err);
  const status = err.status || (err.code === '23505' ? 409 : 500);
  const message = status === 500 && !err.status ? (err.message || err.code || 'Internal Server Error') : err.message;
  res.status(status).json({
    message,
    status,
    timestamp: new Date().toISOString()
  });
}
