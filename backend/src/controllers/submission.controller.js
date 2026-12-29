import * as submissionService from '../services/submission.service.js';

export function createSubmissionController({ pool, aiService } = {}) {
  return {
    async create(req, res, next) {
      try {
        const submission = await submissionService.createSubmission(
          { userId: req.user.id, texts: req.body?.texts },
          { pool, aiService }
        );
        res.status(201).json({
          success: true,
          data: { submission },
        });
      } catch (err) {
        next(err);
      }
    },

    async list(req, res, next) {
      try {
        const submissions = await submissionService.listUserSubmissions(req.user.id, pool);
        res.status(200).json({
          success: true,
          data: { submissions },
        });
      } catch (err) {
        next(err);
      }
    },

    async getById(req, res, next) {
      try {
        const submission = await submissionService.getSubmissionById(
          { submissionId: req.params.id, userId: req.user.id },
          pool
        );
        res.status(200).json({
          success: true,
          data: { submission },
        });
      } catch (err) {
        next(err);
      }
    },

    async retry(req, res, next) {
      try {
        const submission = await submissionService.retryFailedSubmission(
          { submissionId: req.params.id, userId: req.user.id },
          { pool, aiService }
        );
        res.status(200).json({
          success: true,
          data: { submission },
        });
      } catch (err) {
        next(err);
      }
    },

    async askFollowUp(req, res, next) {
      try {
        const result = await submissionService.askSubmissionFollowUp(
          {
            submissionId: req.params.id,
            userId: req.user.id,
            question: req.body?.question,
          },
          { pool, aiService }
        );
        res.status(201).json({
          success: true,
          data: result,
        });
      } catch (err) {
        next(err);
      }
    },
  };
}
