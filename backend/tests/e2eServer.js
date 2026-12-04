import { PGlite } from '@electric-sql/pglite';
import { createApp } from '../src/app.js';
import { runMigrations } from '../migrations/run.js';
import { createAIService } from '../src/services/ai.service.js';

function createMemoryPgPool() {
  const db = new PGlite('memory://');
  let mutex = Promise.resolve();
  const serialize = (fn) => {
    const next = mutex.then(fn, fn);
    mutex = next.catch(() => {});
    return next;
  };
  const client = {
    query: (sql, params = []) =>
      serialize(async () => {
        const res = await db.query(sql, params);
        return {
          rows: res.rows || [],
          rowCount: res.rows && res.rows.length > 0 ? res.rows.length : (res.affectedRows ?? 0),
        };
      }),
    exec: (sql) => serialize(() => db.exec(sql)),
    release: () => {},
  };
  return {
    isEmbedded: true,
    query: client.query,
    exec: client.exec,
    connect: async () => client,
    end: () => db.close(),
  };
}

async function main() {
  const port = Number(process.env.PORT || 5000);
  const pool = createMemoryPgPool();
  await runMigrations(pool);

  const hasLiveKey = Boolean(
    (process.env.GROQ_API_KEY && !process.env.GROQ_API_KEY.includes('your_')) ||
      (process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your_'))
  );

  const aiService = hasLiveKey
    ? undefined
    : createAIService({
        resolveConfig: () => ({
          provider: 'groq',
          model: 'openai/gpt-oss-120b',
          apiKey: 'e2e-test-key',
          timeoutMs: 5000,
        }),
        callProvider: async () =>
          'Common Themes: Modular full-stack architecture, strict validation across boundaries, relational database integrity, and automated verification. Overall Tone: Pragmatic, constructive, and engineering-focused. Key Takeaways: Enforce constraints programmatically on the backend, isolate user data with verified JWT checks, handle external AI failures gracefully, and validate the complete workflow end to end.',
      });

  const app = createApp({ pool, aiService });
  const server = app.listen(port, () => {
    console.log(`[e2e-server] Listening on http://localhost:${port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[e2e-server] Fatal error:', err);
  process.exit(1);
});
