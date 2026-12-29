import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export function getEnv() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const jwtSecret =
    process.env.JWT_SECRET ||
    (nodeEnv === 'production'
      ? ''
      : 'dev-only-insecure-secret-change-before-production-32chars');

  if (nodeEnv === 'production' && (!jwtSecret || jwtSecret.length < 32)) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production.');
  }

  return {
    port: Number(process.env.PORT || 5000),
    nodeEnv,
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    databaseUrl: process.env.DATABASE_URL || '',
    databaseSslRejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'true',
    pgliteDir: process.env.PGLITE_DIR || path.resolve(__dirname, '../../.pglite'),
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    aiProvider: (process.env.AI_PROVIDER || '').toLowerCase(),
    groqApiKey: process.env.GROQ_API_KEY || '',
    groqModel: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS || 25000),
  };
}
