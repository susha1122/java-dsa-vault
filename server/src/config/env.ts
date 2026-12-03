import 'dotenv/config';
import { z } from 'zod';

function stripQuotes(val: string | undefined): string {
  if (!val) return '';
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function optionalUrl(val: string | undefined): string {
  return stripQuotes(val).replace(/\/+$/, '');
}

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z
    .string()
    .transform(stripQuotes)
    .pipe(z.string().min(1, 'DATABASE_URL is required')),
  JWT_SECRET: z
    .string()
    .transform(stripQuotes)
    .pipe(z.string().min(16, 'JWT_SECRET must be at least 16 characters long')),
  CLIENT_URL: z
    .string()
    .optional()
    .transform(optionalUrl),
  GOOGLE_CLIENT_ID: z
    .string()
    .optional()
    .transform((v) => stripQuotes(v)),
  GOOGLE_CLIENT_SECRET: z
    .string()
    .optional()
    .transform((v) => stripQuotes(v)),
  GOOGLE_REDIRECT_URI: z
    .string()
    .optional()
    .transform(optionalUrl),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  throw new Error(`Invalid environment configuration:\n${formatted}`);
}

export const env = parsed.data;

export const isVercel = Boolean(process.env.VERCEL);

export const isGoogleOAuthConfigured =
  env.GOOGLE_CLIENT_ID.trim().length > 0 &&
  env.GOOGLE_CLIENT_SECRET.trim().length > 0 &&
  !env.GOOGLE_CLIENT_ID.startsWith('your-google-') &&
  !env.GOOGLE_CLIENT_SECRET.startsWith('your-google-');
