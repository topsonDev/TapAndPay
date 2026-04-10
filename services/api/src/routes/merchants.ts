import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { MerchantService } from '../services/merchantService';

export const merchantsRouter = Router();
const merchantService = new MerchantService();

const RegisterMerchantSchema = z.object({
  name: z.string().min(2).max(100),
});

const AddTerminalSchema = z.object({
  terminalId: z.string().min(1),
  label: z.string().optional(),
});

// POST /api/v1/merchants — register a new merchant
merchantsRouter.post(
  '/',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = RegisterMerchantSchema.parse(req.body);
      const merchant = await merchantService.register(req.user!.id, body.name);
      res.status(201).json(merchant);
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/merchants/:id/terminals — register a terminal
merchantsRouter.post(
  '/:id/terminals',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = AddTerminalSchema.parse(req.body);
      const terminal = await merchantService.addTerminal(
        req.params.id,
        req.user!.id,
        body.terminalId,
        body.label
      );
      res.status(201).json(terminal);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/merchants/:id
merchantsRouter.get(
  '/:id',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const merchant = await merchantService.getById(req.params.id);
      res.json(merchant);
    } catch (err) {
      next(err);
    }
  }
);
