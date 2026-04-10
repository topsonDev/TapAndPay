# TapAndPay API

Node.js + Express REST API and WebSocket server.

## Endpoints

| Method | Path                              | Description                        |
|--------|-----------------------------------|------------------------------------|
| POST   | /api/v1/auth/google               | Google Sign-In → JWT               |
| POST   | /api/v1/auth/refresh              | Refresh JWT                        |
| POST   | /api/v1/payments/initiate         | Terminal initiates payment         |
| POST   | /api/v1/payments/:id/confirm      | Wallet confirms payment            |
| GET    | /api/v1/payments/:id              | Get payment by ID                  |
| GET    | /api/v1/payments                  | Paginated payment history          |
| POST   | /api/v1/merchants                 | Register merchant                  |
| POST   | /api/v1/merchants/:id/terminals   | Add NFC terminal                   |
| GET    | /api/v1/merchants/:id             | Get merchant                       |
| GET    | /api/v1/wallets/me                | Get wallet balances                |
| GET    | /api/v1/wallets/me/transactions   | On-chain transaction history       |
| GET    | /health                           | Health check                       |

## WebSocket Events

| Event               | Direction         | Description                        |
|---------------------|-------------------|------------------------------------|
| `terminal:join`     | Client → Server   | Terminal registers to room         |
| `wallet:join`       | Client → Server   | Wallet registers to room           |
| `payment:request`   | Server → Wallet   | Push payment request to user       |
| `payment:confirmed` | Server → Terminal | Notify terminal of confirmation    |
| `payment:failed`    | Server → Both     | Payment failure notification       |

## Setup

```bash
cp .env.example .env
pnpm install
pnpm dev
```
