const mongoose = require('mongoose');
const logger = require('./logger');

const RETRY_MS = 5000;

// Mongoose reconnects by itself after a lost connection, but not when the very
// first attempt fails, so keep trying until the database answers.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      bufferCommands: false,
    });
    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`❌ MongoDB connection error: ${error.message}. Retrying in ${RETRY_MS / 1000}s...`);
    setTimeout(connectDB, RETRY_MS).unref();
  }
};

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
  logger.info('MongoDB reconnected');
});

module.exports = connectDB;
