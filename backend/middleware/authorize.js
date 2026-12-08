module.exports = function authorize(...roles) {
  // Check the role that authGuard read from the verified token.
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    next();
  };
};
