import { io, type Socket } from 'socket.io-client';
import type { NfcReader } from './readers/types';
import type { TapPayload } from './ndef';
import { logger } from './logger';

/**
 * Wires an NfcReader to the TapAndPay API. On each decoded tap it emits an
 * `nfc:detected` event over the socket so the API can correlate the physical
 * tap with the pending payment for that terminal.
 *
 * HALFWAY BUILD — this emits the detection signal but does not itself initiate
 * or confirm the payment. The confirmation still flows through the mobile app +
 * API (see paymentService.confirm). A future iteration could let the bridge
 * initiate directly for card-emulation terminals.
 */
export class NfcBridge {
  private socket: Socket | null = null;

  constructor(
    private reader: NfcReader,
    private apiUrl: string
  ) {}

  async start(): Promise<void> {
    this.socket = io(this.apiUrl, { reconnection: true });
    this.socket.on('connect', () =>
      logger.info(`Connected to API at ${this.apiUrl} (${this.socket?.id})`)
    );
    this.socket.on('disconnect', () => logger.warn('Disconnected from API'));

    this.reader.onTap((payload) => this.handleTap(payload));
    await this.reader.start();
    logger.info(`NFC bridge started with reader: ${this.reader.name}`);
  }

  async stop(): Promise<void> {
    await this.reader.stop();
    this.socket?.disconnect();
    logger.info('NFC bridge stopped');
  }

  private handleTap(payload: TapPayload): void {
    logger.info(
      `Tap: terminal=${payload.terminalId} merchant=${payload.merchantId} ` +
        `${payload.amount} ${payload.asset}`
    );
    this.socket?.emit('nfc:detected', payload);
  }
}
