import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { authRouter } from './routes/auth';
import { paymentsRouter } from './routes/payments';
import { merchantsRouter } from './routes/merchants';
import { walletsRouter } from './routes/wallets';
import { healthRouter } from './routes/health';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

export function createApp(): Application {
  const app = express();

  // ── Security ────────────────────────────────────────────────
  app.use(helmet());
  app.use(
    cors({
      origin: (process.env.ALLOWED_ORIGINS ?? '').split(','),
      credentials: true,
    })
  );

  // ── Body Parsing ─────────────────────────────────────────────
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // ── Logging ──────────────────────────────────────────────────
  app.use(requestLogger);

  // ── Routes ───────────────────────────────────────────────────
  app.use('/health', healthRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/payments', paymentsRouter);
  app.use('/api/v1/merchants', merchantsRouter);
  app.use('/api/v1/wallets', walletsRouter);

  // ── Error Handler ────────────────────────────────────────────
  app.use(errorHandler);

  return app;
}
