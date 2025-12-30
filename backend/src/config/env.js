const { z } = require('zod');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().default('5000'),
  CLIENT_URL: z.string().url().optional().or(z.literal('*')).optional(),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRETS: z.string().min(1, 'JWT_SECRETS must include at least one key'),
  JWT_EXPIRY: z.string().default('7d'),
  JWT_AUDIENCE: z.string().optional(),
  JWT_ISSUER: z.string().optional(),
  OTP_EXP_MINUTES: z.string().optional(),
  OTP_PROVIDER_URL: z.string().url().optional(),
  OTP_PROVIDER_KEY: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.string().default('60000'),
  RATE_LIMIT_MAX: z.string().default('120'),
  REQUEST_TIMEOUT_MS: z.string().default('10000'),
  LOG_LEVEL: z.string().default('info'),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  console.error('Environment validation error', result.error.flatten().fieldErrors);
  throw new Error('Invalid environment variables. Please check your .env file.');
}

module.exports = result.data;
