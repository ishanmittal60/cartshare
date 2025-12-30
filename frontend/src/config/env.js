import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z.string().url(),
  VITE_APP_ENV: z.string().default('development'),
  VITE_APP_NAME: z.string().default('CartShare'),
});

const env = envSchema.safeParse(import.meta.env);

if (!env.success) {
  console.error('Environment validation failed', env.error.flatten().fieldErrors);
  throw new Error('Invalid frontend environment variables');
}

export const appConfig = {
  apiUrl: env.data.VITE_API_URL,
  name: env.data.VITE_APP_NAME,
  env: env.data.VITE_APP_ENV,
};
