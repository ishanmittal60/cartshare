const axios = require('axios');
const config = require('../config');
const CircuitBreaker = require('../lib/circuitBreaker');
const logger = require('../lib/logger');
const AppError = require('../errors/AppError');

const breaker = new CircuitBreaker({
  failureThreshold: 3,
  cooldownPeriod: 15000,
  requestTimeout: config.request.timeoutMs,
});

async function deliverOtp({ email, otp }) {
  if (!config.otp.providerUrl) {
    logger.info({ email }, 'OTP provider URL not configured, logging OTP for debugging');
    return;
  }

  try {
    await breaker.exec(
      () =>
        axios.post(
          config.otp.providerUrl,
          { email, otp },
          {
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': config.otp.providerKey,
            },
            timeout: config.request.timeoutMs,
          }
        ),
      'OTP service currently unavailable'
    );
    logger.info({ email }, 'OTP delivered via provider');
  } catch (error) {
    logger.error({ err: error, email }, 'Failed to deliver OTP');
    throw new AppError('OTP service unavailable. Please try again later.', 503, 'OTP_SERVICE_UNAVAILABLE');
  }
}

module.exports = { deliverOtp };
