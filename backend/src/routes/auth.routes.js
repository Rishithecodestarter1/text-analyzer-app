import { Router } from 'express';
import { createAuthController } from '../controllers/auth.controller.js';
import { authRateLimiter } from '../middleware/rateLimit.middleware.js';

export function createAuthRouter({ pool, authenticate }) {
  const router = Router();
  const controller = createAuthController({ pool });

  router.post('/register', authRateLimiter, controller.register);
  router.post('/login', authRateLimiter, controller.login);
  router.post('/logout', authenticate, controller.logout);
  router.get('/me', authenticate, controller.me);

  return router;
}
