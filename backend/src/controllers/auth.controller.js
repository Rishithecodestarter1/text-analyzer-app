import * as authService from '../services/auth.service.js';

export function createAuthController({ pool } = {}) {
  return {
    async register(req, res, next) {
      try {
        const result = await authService.registerUser(req.body || {}, pool);
        res.status(201).json({
          success: true,
          data: result,
        });
      } catch (err) {
        next(err);
      }
    },

    async login(req, res, next) {
      try {
        const result = await authService.loginUser(req.body || {}, pool);
        res.status(200).json({
          success: true,
          data: result,
        });
      } catch (err) {
        next(err);
      }
    },

    async logout(req, res, next) {
      try {
        await authService.logoutToken(req.tokenPayload || {}, pool);
        res.status(200).json({
          success: true,
          data: { message: 'Logged out successfully.' },
        });
      } catch (err) {
        next(err);
      }
    },

    async me(req, res) {
      res.status(200).json({
        success: true,
        data: { user: req.user },
      });
    },
  };
}
