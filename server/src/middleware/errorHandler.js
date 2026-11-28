export function notFoundHandler(request, _response, next) {
  const error = new Error(`Route not found: ${request.method} ${request.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, _request, response, _next) {
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'An unexpected server error occurred.';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors).map((item) => item.message).join(' ');
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'An account with this email already exists.';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'The requested resource ID is invalid.';
  }

  if (statusCode >= 500) console.error(error);
  response.status(statusCode).json({ message: statusCode >= 500 && !error.isOperational ? 'An unexpected server error occurred.' : message });
}
