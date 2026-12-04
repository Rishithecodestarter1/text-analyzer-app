import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { getEnv } from './config/env.js';
import { getPool } from './db/pool.js';
import { createAuthMiddleware } from './middleware/auth.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { createAuthRouter } from './routes/auth.routes.js';
import { createSubmissionRouter } from './routes/submission.routes.js';
import { createHealthRouter } from './routes/health.routes.js';
import { buildOpenApiSpec } from './docs/openapi.js';

export function createApp({ pool, aiService } = {}) {
  const app = express();
  const env = getEnv();
  const dbPool = pool || getPool();

  const allowedOrigins = env.corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.set('trust proxy', 1);

  app.use(
    helmet({
      // Allow Swagger UI assets/inline scripts on /api-docs
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));

  const openApiSpec = buildOpenApiSpec('/');
  app.get('/api-docs.json', (_req, res) => {
    res.json(openApiSpec);
  });
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customSiteTitle: 'Techmiss3 Text Analyzer API Docs',
    })
  );

  const authenticate = createAuthMiddleware({ pool: dbPool });

  app.use('/api/health', createHealthRouter({ pool: dbPool }));
  app.use('/api/auth', createAuthRouter({ pool: dbPool, authenticate }));
  app.use('/api/submissions', createSubmissionRouter({ pool: dbPool, aiService, authenticate }));

  app.get('/favicon.ico', (_req, res) => {
    res.status(204).end();
  });

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      data: {
        name: 'Techmiss3 Text Analyzer API',
        docs: '/api-docs',
        health: '/api/health',
      },
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
