/**
 * server.js — HTTP server entry point (no Express logic here)
 *
 * Responsibilities:
 *  1. Load environment variables
 *  2. Import the configured Express app
 *  3. Bind to port and start listening
 *  4. Handle OS-level process signals (SIGTERM, unhandledRejection)
 */

require('dotenv').config({ override: true });

const app = require('./app');
const logger = require('./config/logger');

const PORT = process.env.PORT || 5000;

// ─── Start HTTP server ─────────────────────────────────────────────
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running in [${process.env.NODE_ENV}] mode on port ${PORT}`);
});

// Initialize WebSocket for real-time AI interviews
const initSocket = require('./socket');
const io = initSocket(server);

// ─── Shutdown ──────────────────────────────────────────────────────
// Open sockets can keep server.close() waiting forever, which would leave a
// process that accepts nothing but never restarts. Hence the time limit.
const shutdown = (exitCode) => {
  setTimeout(() => process.exit(exitCode), 8000).unref();
  io.close(() => process.exit(exitCode)); // also closes the HTTP server
};

process.on('unhandledRejection', (err) => {
  logger.error(`💥 Unhandled Rejection: ${err?.stack || err}`);
  shutdown(1);
});

process.on('uncaughtException', (err) => {
  logger.error(`💥 Uncaught Exception: ${err.stack}`);
  process.exit(1);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  shutdown(0);
});

module.exports = server;
