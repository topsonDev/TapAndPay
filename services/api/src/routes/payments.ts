import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { PaymentService } from '../services/paymentService';

export const paymentsRouter = Router();
const paymentService = new PaymentService();

const InitiatePaymentSchema = z.object({
  terminalId: z.string().min(1),
  merchantId: z.string().min(1),
  asset: z.enum(['XLM', 'USDC', 'EURC']),
  amount: z.number().positive(),
});

// POST /api/v1/payments/initiate
// Called by the terminal to signal NFC tap and request payment
paymentsRouter.post(
  '/initiate',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = InitiatePaymentSchema.parse(req.body);
      const payment = await paymentService.initiate(body);
      res.status(201).json(payment);
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/payments/:id/confirm
// Called by the mobile wallet to approve and sign the transaction
paymentsRouter.post(
  '/:id/confirm',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await paymentService.confirm(req.params.id, req.user!.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/payments/:id
paymentsRouter.get(
  '/:id',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payment = await paymentService.getById(req.params.id);
      res.json(payment);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/payments — paginated payment history for user
paymentsRouter.get(
  '/',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await paymentService.listForUser(req.user!.id, page, limit);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);
