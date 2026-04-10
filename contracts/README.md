# TapAndPay — Soroban Smart Contracts

Rust-based smart contracts deployed on Stellar via Soroban.

## Contracts

| Contract            | Description                                              |
|---------------------|----------------------------------------------------------|
| `payment`           | Core payment execution: authorize, validate, settle      |
| `escrow`            | Holds funds during pending NFC transactions              |
| `merchant-registry` | On-chain merchant registration and terminal verification |

## Prerequisites

- [Rust](https://rustup.rs/) + `wasm32-unknown-unknown` target
- [Stellar CLI](https://developers.stellar.org/docs/smart-contracts/getting-started/setup)

```bash
rustup target add wasm32-unknown-unknown
cargo install --locked stellar-cli --features opt
```

## Build

```bash
cargo build --release --target wasm32-unknown-unknown
```

## Test

```bash
cargo test
```

## Deploy (Testnet)

```bash
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/payment.wasm \
  --source <IDENTITY> \
  --network testnet
```
