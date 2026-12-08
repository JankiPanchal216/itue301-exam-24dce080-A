const { performance } = require('node:perf_hooks');

module.exports = function requestLogger(req, res, next) {
  const start = performance.now();
  const path = req.path;
  // The finish event gives us the final status and elapsed response time.
  res.on('finish', () => {
    const elapsed = (performance.now() - start).toFixed(2);
    console.log(`[${req.method}] [${path}] [${res.statusCode}] [${elapsed} ms]`);
  });
  next();
};
