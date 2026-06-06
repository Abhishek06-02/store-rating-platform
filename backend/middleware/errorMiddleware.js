const errorHandler = (err, req, res, next) => {
  console.error('API Error:', err);

  const statusCode = err.statusCode || 500;
  
  res.status(statusCode).json({
    status: err.status || 'error',
    message: err.message || 'Internal Server Error',
    // Include stack trace only in development mode
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

// Async error wrapper to avoid writing try-catch in every controller method (cleaner code!)
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  asyncHandler
};
