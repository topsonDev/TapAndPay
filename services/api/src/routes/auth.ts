import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthService } from '../services/authService';

export const authRouter = Router();
const authService = new AuthService();

const GoogleAuthSchema = z.object({
  idToken: z.string().min(1),
});

// POST /api/v1/auth/google
// Exchange a Google ID token for a TapAndPay JWT + Stellar keypair
authRouter.post(
  '/google',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { idToken } = GoogleAuthSchema.parse(req.body);
      const result = await authService.googleSignIn(idToken);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/auth/refresh
authRouter.post(
  '/refresh',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshToken(refreshToken);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);
