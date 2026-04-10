import { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { logger } from './lib/logger';

export function createSocketServer(httpServer: HttpServer): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: (process.env.ALLOWED_ORIGINS ?? '').split(','),
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    // Terminal joins its own room to receive payment requests
    socket.on('terminal:join', (terminalId: string) => {
      socket.join(`terminal:${terminalId}`);
      logger.info(`Terminal ${terminalId} joined room`);
    });

    // Mobile wallet joins user room to receive settlement confirmations
    socket.on('wallet:join', (userId: string) => {
      socket.join(`wallet:${userId}`);
      logger.info(`Wallet ${userId} joined room`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

// ── Event Emitters (used by payment service) ──────────────────────────────────

export const socketEvents = {
  PAYMENT_REQUEST: 'payment:request',
  PAYMENT_CONFIRMED: 'payment:confirmed',
  PAYMENT_FAILED: 'payment:failed',
  NFC_DETECTED: 'nfc:detected',
};
