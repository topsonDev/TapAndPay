import { createInterface } from 'readline';
import { encodeNdef, decodeNdef, type TapPayload } from '../ndef';
import type { NfcReader, TapHandler } from './types';

/**
 * Software NFC reader for local dev and CI — no hardware required.
 *
 * It round-trips payloads through the real NDEF codec (encode → decode) so the
 * simulated path exercises the same bytes a physical tag would carry. Taps are
 * driven either programmatically via `simulateTap()` or interactively from
 * stdin (type `terminalId,merchantId,asset,amount` and press enter).
 */
export class SimulatorReader implements NfcReader {
  readonly name = 'simulator';
  private handler: TapHandler | null = null;
  private rl: ReturnType<typeof createInterface> | null = null;

  async start(): Promise<void> {
    if (process.env.NFC_SIM_INTERACTIVE === 'true') {
      this.rl = createInterface({ input: process.stdin });
      this.rl.on('line', (line) => {
        const [terminalId, merchantId, asset, amount] = line.split(',');
        if (!terminalId || !merchantId) return;
        void this.simulateTap({
          terminalId: terminalId.trim(),
          merchantId: merchantId.trim(),
          asset: (asset?.trim() ?? 'XLM') as TapPayload['asset'],
          amount: parseFloat(amount ?? '0'),
        });
      });
    }
  }

  async stop(): Promise<void> {
    this.rl?.close();
    this.rl = null;
  }

  onTap(handler: TapHandler): void {
    this.handler = handler;
  }

  /** Inject a tap, routing it through the real NDEF encode/decode round-trip. */
  async simulateTap(payload: TapPayload): Promise<void> {
    const bytes = encodeNdef(payload);
    const decoded = decodeNdef(bytes);
    await this.handler?.(decoded);
  }
}
