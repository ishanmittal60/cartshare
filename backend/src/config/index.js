const env = require('./env');

const jwtSecrets = env.JWT_SECRETS.split(',').map((secret) => secret.trim()).filter(Boolean);
if (jwtSecrets.length === 0) {
  throw new Error('JWT_SECRETS must include at least one secret');
}

const config = {
  env: env.NODE_ENV,
  app: {
    port: Number(env.PORT),
    clientUrl: env.CLIENT_URL || '*',
  },
  db: {
    uri: env.MONGODB_URI,
  },
  logging: {
    level: env.LOG_LEVEL,
  },
  security: {
    jwtSecrets,
    jwtExpiry: env.JWT_EXPIRY,
    audience: env.JWT_AUDIENCE || undefined,
    issuer: env.JWT_ISSUER || undefined,
  },
  otp: {
    expiresInMinutes: Number(env.OTP_EXP_MINUTES || 10),
    providerUrl: env.OTP_PROVIDER_URL,
    providerKey: env.OTP_PROVIDER_KEY,
  },
  rateLimit: {
    windowMs: Number(env.RATE_LIMIT_WINDOW_MS || 60000),
    max: Number(env.RATE_LIMIT_MAX || 120),
  },
  request: {
    timeoutMs: Number(env.REQUEST_TIMEOUT_MS || 10000),
  },
};

module.exports = config;
