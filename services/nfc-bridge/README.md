# @tapandpay/nfc-bridge

NFC hardware abstraction service. It listens for terminal taps, decodes the
TapAndPay NDEF payload, and forwards a detection signal to the API over
WebSocket.

> **Status: halfway build.** The NDEF codec and simulator reader are fully
> implemented and tested. The physical PC/SC reader is a structural stub — see
> the `TODO(hardware)` block in [`src/readers/pcsc.ts`](src/readers/pcsc.ts).

## Payload contract

Terminals encode this URI onto the tag / emulated card, and the mobile app
(`apps/mobile/hooks/useNFC.ts`) reads it back:

```
tapandpay://pay?terminalId=XXX&merchantId=YYY&asset=USDC&amount=12.5
```

`src/ndef.ts` is the single source of truth for building and parsing it.

## Running

```bash
pnpm --filter @tapandpay/nfc-bridge dev
```

By default it uses the **simulator** reader (no hardware needed). To drive taps
interactively, set `NFC_SIM_INTERACTIVE=true` and type
`terminalId,merchantId,asset,amount` lines into stdin.

Set `NFC_READER=pcsc` to select the physical reader once its wiring is
implemented.

## Architecture

```
NfcReader (interface)
├── SimulatorReader   — stdin / programmatic taps, real NDEF round-trip
└── PcscReader        — nfc-pcsc hardware wiring (stub)

NfcBridge — wires a reader to the API socket, emits `nfc:detected`
```

## Testing

```bash
pnpm --filter @tapandpay/nfc-bridge test
```

Covers URI build/parse and NDEF encode/decode round-trips.
