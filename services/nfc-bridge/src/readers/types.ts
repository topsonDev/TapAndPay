import type { TapPayload } from '../ndef';

export type TapHandler = (payload: TapPayload) => void | Promise<void>;

/**
 * Hardware-agnostic NFC reader. Concrete implementations wrap a physical
 * PC/SC reader, an Android HCE emulation channel, or a software simulator.
 */
export interface NfcReader {
  readonly name: string;
  /** Begin listening for taps. Resolves once the reader is ready. */
  start(): Promise<void>;
  /** Stop listening and release hardware handles. */
  stop(): Promise<void>;
  /** Register a callback fired for every decoded TapAndPay tap. */
  onTap(handler: TapHandler): void;
}
