/**
 * Global request logger middleware.
 * Logs: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
 * Uses res.on('finish') so the final HTTP status code and total response duration are captured accurately.
 */
const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    const timestamp = new Date().toISOString();
    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${durationMs.toFixed(2)} ms] (${timestamp})`
    );
  });

  next();
};

module.exports = requestLogger;
