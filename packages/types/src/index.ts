// ── Assets ───────────────────────────────────────────────────────────────────

export type StellarAsset = 'XLM' | 'USDC' | 'EURC';

// ── Payment ──────────────────────────────────────────────────────────────────

export type PaymentStatus = 'pending' | 'settled' | 'failed' | 'refunded';

export interface Payment {
  id: string;
  userId: string;
  merchantId: string;
  terminalId: string;
  asset: StellarAsset;
  amount: number;
  status: PaymentStatus;
  txHash?: string;
  settledAt?: string;
  createdAt: string;
}

export interface InitiatePaymentRequest {
  terminalId: string;
  merchantId: string;
  asset: StellarAsset;
  amount: number;
}

export interface InitiatePaymentResponse {
  paymentId: string;
  status: 'pending';
  terminalId: string;
  merchantId: string;
  asset: StellarAsset;
  amount: number;
}

// ── Merchant ─────────────────────────────────────────────────────────────────

export type MerchantStatus = 'active' | 'suspended';

export interface Merchant {
  id: string;
  ownerId: string;
  name: string;
  status: MerchantStatus;
  createdAt: string;
}

export interface Terminal {
  id: string;
  merchantId: string;
  label?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

// ── User / Wallet ─────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  stellarAddress: string;
  createdAt: string;
}

export interface WalletBalance {
  asset: string;
  balance: string;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthResponse {
  accessToken: string;
  user: User;
}

// ── WebSocket Events ──────────────────────────────────────────────────────────

export interface PaymentRequestEvent {
  paymentId: string;
  merchantId: string;
  merchantName: string;
  asset: StellarAsset;
  amount: number;
}

export interface PaymentConfirmedEvent {
  paymentId: string;
  txHash: string;
}

export interface PaymentFailedEvent {
  paymentId: string;
  reason: string;
}

// ── API Responses ─────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
}

export interface ApiError {
  error: string;
  details?: unknown;
}
