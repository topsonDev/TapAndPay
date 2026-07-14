import { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { logger } from './lib/logger';

let ioRef: SocketServer | null = null;

export function createSocketServer(httpServer: HttpServer): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: (process.env.ALLOWED_ORIGINS ?? '').split(','),
      credentials: true,
    },
  });
  ioRef = io;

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

function emit(room: string, event: string, payload: unknown): void {
  if (!ioRef) {
    logger.warn(`Socket server not initialized; dropping ${event} → ${room}`);
    return;
  }
  ioRef.to(room).emit(event, payload);
}

/** Notify a terminal that a payment request is pending (customer should tap). */
export function emitPaymentRequest(
  terminalId: string,
  payload: { paymentId: string; asset: string; amount: number }
): void {
  emit(`terminal:${terminalId}`, socketEvents.PAYMENT_REQUEST, payload);
}

/** Notify both the terminal and the paying wallet that settlement succeeded. */
export function emitPaymentConfirmed(
  terminalId: string,
  userId: string,
  payload: { paymentId: string; txHash: string }
): void {
  emit(`terminal:${terminalId}`, socketEvents.PAYMENT_CONFIRMED, payload);
  emit(`wallet:${userId}`, socketEvents.PAYMENT_CONFIRMED, payload);
}

/** Notify a terminal that settlement failed so it can reset. */
export function emitPaymentFailed(
  terminalId: string,
  payload: { paymentId: string; reason: string }
): void {
  emit(`terminal:${terminalId}`, socketEvents.PAYMENT_FAILED, payload);
}
