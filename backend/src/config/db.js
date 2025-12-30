const mongoose = require('mongoose');
const config = require('.');
const logger = require('../lib/logger');

async function connectDB() {
  const mongoUri = config.db.uri;
  mongoose.set('strictQuery', true);

  await mongoose.connect(mongoUri);
  logger.info('MongoDB connected');
}

module.exports = connectDB;
