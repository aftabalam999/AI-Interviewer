const AppError = require('./AppError');

/** What to tell the user when the AI provider fails. */
const aiError = (err, message) => (err?.status === 429
  ? new AppError('The AI is at its limit right now. Please try again in a few minutes.', 503)
  : new AppError(message, 502));

module.exports = aiError;
