import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';
import { getPool } from '../db/pool.js';
import { getUserById, isTokenRevoked } from '../services/auth.service.js';
import { AuthenticationError } from '../utils/errors.js';

export function createAuthMiddleware({ pool } = {}) {
  return async function authenticate(req, res, next) {
    try {
      const authHeader = req.headers.authorization || '';
      if (!authHeader.startsWith('Bearer ')) {
        throw new AuthenticationError('Missing or invalid Authorization header.');
      }

      const token = authHeader.slice(7).trim();
      if (!token) {
        throw new AuthenticationError('Authentication token is required.');
      }

      const env = getEnv();
      let payload;
      try {
        payload = jwt.verify(token, env.jwtSecret);
      } catch {
        throw new AuthenticationError('Invalid or expired authentication token.');
      }

      const dbPool = pool || getPool();
      if (await isTokenRevoked(payload.jti, dbPool)) {
        throw new AuthenticationError('Session has been logged out. Please log in again.');
      }

      const user = await getUserById(payload.sub, dbPool);
      req.user = user;
      req.tokenPayload = payload;
      next();
    } catch (err) {
      next(err);
    }
  };
}
