
const errorHandler = (err, req, res, next) => {
  console.error('API Error:', {
    message: err.message,
    path: req.originalUrl,
    method: req.method
  });

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? 'Internal server error'
        : err.message
  });
};

module.exports = errorHandler;
