import { Router } from 'express';
import { createSubmissionController } from '../controllers/submission.controller.js';
import { submissionRateLimiter } from '../middleware/rateLimit.middleware.js';

export function createSubmissionRouter({ pool, aiService, authenticate }) {
  const router = Router();
  const controller = createSubmissionController({ pool, aiService });

  router.use(authenticate);

  router.post('/', submissionRateLimiter, controller.create);
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/:id/retry', submissionRateLimiter, controller.retry);
  router.post('/:id/followups', submissionRateLimiter, controller.askFollowUp);

  return router;
}
