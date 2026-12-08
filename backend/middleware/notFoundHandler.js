/**
 * 404 handler for unknown API routes.
 * Returns structured JSON { success: false, message } with no stack trace.
 */
const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
};

module.exports = notFoundHandler;
