import { getEnv } from './config/env.js';
import { getPool, closePool } from './db/pool.js';
import { runMigrations } from '../migrations/run.js';
import { createApp } from './app.js';

async function startServer() {
  const env = getEnv();
  const pool = getPool();

  await runMigrations(pool);

  const app = createApp({ pool });
  const server = app.listen(env.port, () => {
    console.log(
      `[server] Techmiss3 Text Analyzer API listening on http://localhost:${env.port} (${
        pool.isEmbedded ? 'embedded PGlite PostgreSQL' : 'PostgreSQL'
      })`
    );
    console.log(`[server] Swagger docs available at http://localhost:${env.port}/api-docs`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
