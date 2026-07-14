import {
  SorobanClient,
  ASSET_CONTRACTS,
  Keypair,
  toStroops,
} from '@tapandpay/stellar-sdk';
import type { StellarAsset } from '@tapandpay/types';
import { logger } from './logger';

const network = (process.env.STELLAR_NETWORK ?? 'testnet') as
  | 'testnet'
  | 'futurenet'
  | 'mainnet';

const paymentContractId = process.env.PAYMENT_CONTRACT_ID ?? '';

/**
 * Whether on-chain settlement is fully configured. When false, the payment
 * service records a DB-only "settled" row and logs a warning — this keeps the
 * demo flow working before contracts are deployed (halfway build).
 */
export function isOnChainEnabled(): boolean {
  return Boolean(paymentContractId);
}

let client: SorobanClient | null = null;
function getClient(): SorobanClient {
  if (!client) {
    if (!paymentContractId) {
      throw new Error('PAYMENT_CONTRACT_ID is not set');
    }
    client = new SorobanClient({ network, paymentContractId });
  }
  return client;
}

export function resolveAssetContract(asset: StellarAsset): string {
  const sac = ASSET_CONTRACTS[network]?.[asset];
  if (!sac) {
    throw new Error(
      `No SAC address configured for ${asset} on ${network}. ` +
        `Wrap the asset and populate ASSET_CONTRACTS.`
    );
  }
  return sac;
}

export interface SettleOnChainInput {
  paymentId: string;
  payerSecret: string;
  merchantAddress: string;
  asset: StellarAsset;
  amount: number;
}

/**
 * Execute the on-chain payment. Throws if not configured or if the tx fails.
 */
export async function settleOnChain(input: SettleOnChainInput): Promise<string> {
  const client = getClient();
  const payerKeypair = Keypair.fromSecret(input.payerSecret);
  const result = await client.executePayment({
    paymentId: input.paymentId,
    payerKeypair,
    merchantAddress: input.merchantAddress,
    assetContractId: resolveAssetContract(input.asset),
    amountStroops: toStroops(input.amount),
  });
  logger.info(`On-chain payment settled: ${input.paymentId} tx=${result.txHash}`);
  return result.txHash;
}
