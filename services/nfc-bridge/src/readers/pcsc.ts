import { decodeNdef } from '../ndef';
import type { NfcReader, TapHandler } from './types';

/**
 * Physical PC/SC reader (ACR122U and similar) via the `nfc-pcsc` library.
 *
 * HALFWAY BUILD — this is a structural stub. The NDEF decode path is real and
 * shared with the simulator, but the hardware wiring is not implemented so the
 * service can run and be developed without a reader attached.
 *
 * TODO(hardware):
 *   1. Add `nfc-pcsc` to dependencies (native deps: libpcsclite on Linux).
 *   2. In start(), `new NFC()` and subscribe to the 'reader' event.
 *   3. On the reader's 'card' event, read the NDEF blocks (reader.read) and
 *      pass the bytes to decodeNdef() below.
 *   4. Map hardware errors to structured logs and auto-reconnect on unplug.
 */
export class PcscReader implements NfcReader {
  readonly name = 'pcsc';
  private handler: TapHandler | null = null;

  async start(): Promise<void> {
    throw new Error(
      'PcscReader is not implemented yet. Set NFC_READER=simulator for local dev, ' +
        'or implement the nfc-pcsc wiring (see TODOs in readers/pcsc.ts).'
    );
  }

  async stop(): Promise<void> {
    // no-op until hardware wiring lands
  }

  onTap(handler: TapHandler): void {
    this.handler = handler;
  }

  /** Shared decode path the hardware 'card' handler will call once wired. */
  protected async handleCardBytes(bytes: Uint8Array): Promise<void> {
    const payload = decodeNdef(bytes);
    await this.handler?.(payload);
  }
}
