/**
 * Global Express error-handling middleware (registered last).
 * Maps Mongoose and application errors into structured JSON { success: false, message }
 * without ever leaking raw Mongoose internals or stack traces.
 */
const errorHandler = (err, req, res, _next) => {
  // 1. Mongoose ValidationError -> 400 with list of messages
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
      errors: messages,
    });
  }

  // 2. MongoDB Duplicate Key Error (code 11000) -> 409
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    const message =
      duplicateField === 'email'
        ? 'An account with this email is already registered.'
        : `Duplicate value for ${duplicateField}. Please use a different value.`;
    return res.status(409).json({
      success: false,
      message,
    });
  }

  // 3. Mongoose CastError (invalid ObjectId) -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'identifier'} format.`,
    });
  }

  // 4. Malformed JSON body -> 400
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON in request body.',
    });
  }

  // 5. Fallback application or unexpected server error -> 500 (never leak stack trace)
  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'An unexpected internal server error occurred.'
      : err.message || 'Request failed.';

  if (statusCode >= 500) {
    console.error('[ERROR]', err.message);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
