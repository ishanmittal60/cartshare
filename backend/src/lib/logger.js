const pino = require('pino');
const config = require('../config');

const logger = pino({
  level: config.logging.level,
  base: { service: 'cartshare-api', env: config.env },
  transport: config.env === 'development' ? { target: 'pino-pretty', options: { translateTime: 'SYS:standard' } } : undefined,
});

module.exports = logger;
