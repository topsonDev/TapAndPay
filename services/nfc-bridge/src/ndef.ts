import type { StellarAsset } from '@tapandpay/types';

/**
 * The payload a terminal writes to an NFC tag / emulated card. The mobile app
 * reads this back in apps/mobile/hooks/useNFC.ts, so the URI shape here is a
 * contract with that code:
 *
 *   tapandpay://pay?terminalId=XXX&merchantId=YYY&asset=USDC&amount=12.5
 */
export interface TapPayload {
  terminalId: string;
  merchantId: string;
  asset: StellarAsset;
  amount: number;
}

const SCHEME = 'tapandpay://pay';

/**
 * NDEF URI identifier codes (NFC Forum URI RTD). 0x00 = no prefix, meaning the
 * full URI is stored verbatim in the record. We use 0x00 because the
 * `tapandpay://` scheme has no standard abbreviation code.
 */
const URI_IDENTIFIER_NONE = 0x00;

export function buildTapUri(payload: TapPayload): string {
  const params = new URLSearchParams({
    terminalId: payload.terminalId,
    merchantId: payload.merchantId,
    asset: payload.asset,
    amount: String(payload.amount),
  });
  return `${SCHEME}?${params.toString()}`;
}

export function parseTapUri(uri: string): TapPayload {
  const url = new URL(uri);
  if (`${url.protocol}//${url.host}${url.pathname}`.replace(/\/$/, '') !== SCHEME) {
    throw new Error(`Not a TapAndPay URI: ${uri}`);
  }
  const terminalId = url.searchParams.get('terminalId');
  const merchantId = url.searchParams.get('merchantId');
  const asset = (url.searchParams.get('asset') ?? 'XLM') as StellarAsset;
  const amount = parseFloat(url.searchParams.get('amount') ?? '0');

  if (!terminalId || !merchantId) {
    throw new Error('TapAndPay URI missing terminalId or merchantId');
  }
  return { terminalId, merchantId, asset, amount };
}

/**
 * Encode a TapPayload as a single NDEF URI record (well-known type "U").
 * Returns the raw NDEF message bytes suitable for writing to a tag.
 *
 * Record layout (short record, single message):
 *   [header][type length][payload length][type "U"][id byte][uri bytes]
 */
export function encodeNdef(payload: TapPayload): Uint8Array {
  const uri = buildTapUri(payload);
  const uriBytes = new TextEncoder().encode(uri);

  const TNF_WELL_KNOWN = 0x01;
  const MB = 0x80; // Message Begin
  const ME = 0x40; // Message End
  const SR = 0x10; // Short Record
  const header = MB | ME | SR | TNF_WELL_KNOWN;

  const type = 0x55; // 'U'
  const payloadLen = uriBytes.length + 1; // +1 for the URI identifier byte

  return new Uint8Array([
    header,
    0x01, // type length
    payloadLen,
    type,
    URI_IDENTIFIER_NONE,
    ...uriBytes,
  ]);
}

/**
 * Decode an NDEF URI record produced by encodeNdef (or a compatible tag) back
 * into a TapPayload. Only handles the short-record URI case this service emits;
 * a full NDEF parser is out of scope for the bridge.
 *
 * TODO(ndef): support multi-record messages and non-short (>255 byte) records
 * if we ever embed richer metadata on the tag.
 */
export function decodeNdef(message: Uint8Array): TapPayload {
  if (message.length < 5) throw new Error('NDEF message too short');

  const typeLen = message[1];
  const payloadLen = message[2];
  const typeStart = 3;
  const type = message[typeStart];
  if (type !== 0x55) throw new Error('Not an NDEF URI record');

  const uriStart = typeStart + typeLen + 1; // skip type + URI identifier byte
  const uriBytes = message.subarray(uriStart, uriStart + payloadLen - 1);
  const uri = new TextDecoder().decode(uriBytes);
  return parseTapUri(uri);
}
