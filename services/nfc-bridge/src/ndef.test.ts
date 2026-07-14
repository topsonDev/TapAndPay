import { describe, it, expect } from 'vitest';
import {
  buildTapUri,
  parseTapUri,
  encodeNdef,
  decodeNdef,
  type TapPayload,
} from './ndef';

const sample: TapPayload = {
  terminalId: 'term_abc123',
  merchantId: 'merch_xyz789',
  asset: 'USDC',
  amount: 12.5,
};

describe('NDEF URI codec', () => {
  it('builds a tapandpay:// URI with all params', () => {
    const uri = buildTapUri(sample);
    expect(uri).toContain('tapandpay://pay?');
    expect(uri).toContain('terminalId=term_abc123');
    expect(uri).toContain('asset=USDC');
    expect(uri).toContain('amount=12.5');
  });

  it('round-trips build → parse', () => {
    expect(parseTapUri(buildTapUri(sample))).toEqual(sample);
  });

  it('round-trips encode → decode through NDEF bytes', () => {
    const bytes = encodeNdef(sample);
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(decodeNdef(bytes)).toEqual(sample);
  });

  it('rejects a non-TapAndPay URI', () => {
    expect(() => parseTapUri('https://example.com/pay')).toThrow();
  });

  it('rejects a URI missing required ids', () => {
    expect(() => parseTapUri('tapandpay://pay?asset=XLM&amount=1')).toThrow();
  });

  it('defaults asset to XLM when absent', () => {
    const p = parseTapUri('tapandpay://pay?terminalId=t&merchantId=m&amount=5');
    expect(p.asset).toBe('XLM');
  });
});
