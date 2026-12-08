module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  // Turn database errors into predictable JSON messages and HTTP status codes.
  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map(item => item.message);
    return res.status(400).json({ success: false, message: 'Validation failed', details });
  }
  if (error.code === 11000) {
    const message = error.keyPattern?.email ? 'Email is already registered' : 'Value already exists';
    return res.status(409).json({ success: false, message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource ID' });
  }
  if (error.status === 400) {
    return res.status(400).json({ success: false, message: 'Invalid request body' });
  }
  if (error.status === 413) {
    return res.status(413).json({ success: false, message: 'Request body is too large' });
  }

  console.error('[ERROR]', error.name);
  res.status(500).json({ success: false, message: 'Something went wrong' });
};
