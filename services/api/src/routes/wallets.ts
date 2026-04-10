import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/authenticate';
import { WalletService } from '../services/walletService';

export const walletsRouter = Router();
const walletService = new WalletService();

// GET /api/v1/wallets/me — get current user's wallet balances
walletsRouter.get(
  '/me',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const balances = await walletService.getBalances(req.user!.stellarAddress);
      res.json(balances);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/wallets/me/transactions — on-chain transaction history
walletsRouter.get(
  '/me/transactions',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cursor = req.query.cursor as string | undefined;
      const txns = await walletService.getTransactions(req.user!.stellarAddress, cursor);
      res.json(txns);
    } catch (err) {
      next(err);
    }
  }
);
