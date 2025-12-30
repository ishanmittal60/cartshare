const AppError = require('../errors/AppError');

class CircuitBreaker {
  constructor({ failureThreshold = 5, cooldownPeriod = 10000, requestTimeout = 5000 } = {}) {
    this.failureThreshold = failureThreshold;
    this.cooldownPeriod = cooldownPeriod;
    this.requestTimeout = requestTimeout;
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.nextAttempt = Date.now();
  }

  async exec(action, fallbackMessage = 'Service temporarily unavailable') {
    if (this.state === 'OPEN') {
      if (Date.now() > this.nextAttempt) {
        this.state = 'HALF';
      } else {
        throw new AppError(fallbackMessage, 503, 'CIRCUIT_OPEN');
      }
    }

    try {
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Circuit breaker timeout')), this.requestTimeout);
      });
      const result = await Promise.race([action(), timeoutPromise]);
      this.success();
      return result;
    } catch (error) {
      this.fail();
      throw error;
    }
  }

  success() {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  fail() {
    this.failureCount += 1;
    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.cooldownPeriod;
    }
  }
}

module.exports = CircuitBreaker;
