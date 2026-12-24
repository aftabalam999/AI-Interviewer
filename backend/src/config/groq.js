/**
 * config/groq.js — the AI provider.
 *
 * Groq limits requests per day and text per minute for every model separately,
 * so when one model is at its limit (or down) the next one answers instead.
 */

const Groq = require('groq-sdk');
const logger = require('./logger');

if (!process.env.GROQ_API_KEY) {
  logger.warn('GROQ_API_KEY is missing: the AI features will not work.');
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || 'missing', timeout: 60_000 });

const MODELS = [...new Set([
  process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
])];

// These models think before they answer, and that counts as output too
const THINKING_TOKENS = 400;
const settingsFor = (model, params) => (model.startsWith('openai/gpt-oss')
  ? { model, reasoning_effort: 'low', max_tokens: params.max_tokens + THINKING_TOKENS }
  : { model });

const canTryAnother = (err) => err.status === 429 || err.status === 413 || err.status >= 500 || !err.status;

/** Like groq.chat.completions.create(), without the model. */
const complete = async (params) => {
  for (const [i, model] of MODELS.entries()) {
    const isLast = i === MODELS.length - 1;
    try {
      return await groq.chat.completions.create(
        { ...params, ...settingsFor(model, params) },
        { maxRetries: isLast ? 1 : 0 } // a retry can wait for up to a minute
      );
    } catch (err) {
      if (isLast || !canTryAnother(err)) throw err;
      logger.warn(`${model} cannot answer (${err.status || err.message}), trying the next model.`);
    }
  }
};

module.exports = { complete, MODELS };
