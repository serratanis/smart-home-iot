
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),

  HOST: z.string().default('127.0.0.1'),

  NODE_ENV: z.enum([
    'development',
    'production',
    'test'
  ]).default('development'),

  FRONTEND_URL: z.string()
    .url()
    .default('http://localhost:5173'),

  DATABASE_PATH: z.string()
    .default('./data/smarthome.db'),

  SIMULATION_MODE: z.enum(['true', 'false'])
    .default('true')
    .transform(value => value === 'true')
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    '[ERROR] Gecersiz ortam degiskenleri:',
    result.error.issues
  );

  process.exit(1);
}

export const env = result.data;
