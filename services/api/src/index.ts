import 'dotenv/config';
import { createApp } from './app';
import { createSocketServer } from './socket';
import { logger } from './lib/logger';
import { db } from './lib/db';
import { redis } from './lib/redis';
import http from 'http';

const PORT = parseInt(process.env.PORT ?? '4000', 10);

async function bootstrap() {
  await db.connect();
  await redis.connect();

  const app = createApp();
  const httpServer = http.createServer(app);
  createSocketServer(httpServer);

  httpServer.listen(PORT, () => {
    logger.info(`TapAndPay API running on port ${PORT} [${process.env.NODE_ENV}]`);
  });

  process.on('SIGTERM', async () => {
    logger.info('SIGTERM received — shutting down gracefully');
    await db.disconnect();
    await redis.disconnect();
    process.exit(0);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
