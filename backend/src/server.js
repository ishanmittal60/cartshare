require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config');
const logger = require('./lib/logger');

async function bootstrap() {
  try {
    await connectDB();
    const server = http.createServer(app);
    server.listen(config.app.port, () => {
      logger.info(`CartShare API running on port ${config.app.port}`);
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to start server');
    process.exit(1);
  }
}

bootstrap();
