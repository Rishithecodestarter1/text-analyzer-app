import { Router } from 'express';
import { getPool } from '../db/pool.js';

export function createHealthRouter({ pool } = {}) {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const dbPool = pool || getPool();
      await dbPool.query('SELECT 1');
      res.status(200).json({
        success: true,
        data: {
          status: 'ok',
          database: dbPool.isEmbedded ? 'embedded-postgresql' : 'postgresql',
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
