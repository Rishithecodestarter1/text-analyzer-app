import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';
import { getEnv } from '../config/env.js';

const { Pool } = pg;

let activePool = null;

/**
 * Wraps a PGlite instance in a pg.Pool-compatible interface so local development
 * and automated tests execute real PostgreSQL SQL without requiring an external server.
 */
function createPGlitePool(dataDir) {
  const db = new PGlite(dataDir);
  let mutex = Promise.resolve();

  const runSerialized = (fn) => {
    const next = mutex.then(fn, fn);
    mutex = next.catch(() => {});
    return next;
  };

  const normalizeResult = (res) => ({
    rows: res.rows || [],
    rowCount: res.rows && res.rows.length > 0 ? res.rows.length : (res.affectedRows ?? 0),
  });

  const clientWrapper = {
    query: (text, params = []) =>
      runSerialized(async () => {
        const res = await db.query(text, params);
        return normalizeResult(res);
      }),
    exec: (sql) =>
      runSerialized(async () => {
        await db.exec(sql);
      }),
    release: () => {},
  };

  return {
    isEmbedded: true,
    query: (text, params = []) => clientWrapper.query(text, params),
    exec: (sql) => clientWrapper.exec(sql),
    connect: async () => clientWrapper,
    end: async () => {
      await db.close();
    },
  };
}

function createPgPool(databaseUrl, rejectUnauthorized = false) {
  const needsSsl =
    databaseUrl.includes('sslmode=require') ||
    databaseUrl.includes('neon.tech') ||
    databaseUrl.includes('render.com') ||
    process.env.NODE_ENV === 'production';

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: needsSsl ? { rejectUnauthorized } : false,
  });

  return {
    isEmbedded: false,
    query: (text, params) => pool.query(text, params),
    exec: (sql) => pool.query(sql),
    connect: async () => {
      const client = await pool.connect();
      return {
        query: (text, params) => client.query(text, params),
        exec: (sql) => client.query(sql),
        release: () => client.release(),
      };
    },
    end: () => pool.end(),
  };
}

export function getPool() {
  if (activePool) {
    return activePool;
  }

  const env = getEnv();
  if (env.databaseUrl && process.env.USE_PGLITE !== 'true') {
    activePool = createPgPool(env.databaseUrl, env.databaseSslRejectUnauthorized);
  } else {
    const dir = process.env.NODE_ENV === 'test' ? 'memory://' : env.pgliteDir;
    activePool = createPGlitePool(dir);
  }

  return activePool;
}

export function setPool(customPool) {
  activePool = customPool;
}

export async function closePool() {
  if (activePool) {
    await activePool.end();
    activePool = null;
  }
}
