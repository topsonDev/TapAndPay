import { v4 as uuidv4 } from 'uuid';
import { db } from '../lib/db';
import { redis } from '../lib/redis';
import { logger } from '../lib/logger';
import { decryptSecret } from '../lib/crypto';
import { isOnChainEnabled, settleOnChain } from '../lib/stellar';
import { emitPaymentConfirmed, emitPaymentFailed } from '../socket';
import type { StellarAsset } from '@tapandpay/types';

interface InitiatePaymentInput {
  terminalId: string;
  merchantId: string;
  asset: 'XLM' | 'USDC' | 'EURC';
  amount: number;
}

export class PaymentService {
  async initiate(input: InitiatePaymentInput) {
    const paymentId = uuidv4();

    // Cache pending payment for 60 seconds (NFC tap window)
    await redis.set(
      `payment:pending:${paymentId}`,
      JSON.stringify({ ...input, paymentId, createdAt: Date.now() }),
      60
    );

    logger.info(`Payment initiated: ${paymentId}`);
    return { paymentId, status: 'pending', ...input };
  }

  async confirm(paymentId: string, userId: string) {
    const raw = await redis.get(`payment:pending:${paymentId}`);
    if (!raw) throw new Error('Payment not found or expired');

    const pending = JSON.parse(raw) as {
      merchantId: string;
      terminalId: string;
      asset: StellarAsset;
      amount: number;
    };

    let txHash: string | null = null;
    try {
      txHash = await this.executeSettlement(paymentId, userId, pending);
    } catch (err) {
      logger.error(`On-chain settlement failed for ${paymentId}`, err);
      await this.markFailed(paymentId, userId, pending);
      emitPaymentFailed(pending.terminalId, {
        paymentId,
        reason: (err as Error).message,
      });
      throw err;
    }

    const record = {
      id: paymentId,
      userId,
      merchantId: pending.merchantId,
      terminalId: pending.terminalId,
      asset: pending.asset,
      amount: pending.amount,
      status: 'settled' as const,
      txHash,
      settledAt: new Date().toISOString(),
    };

    await db.query(
      `INSERT INTO payments (id, user_id, merchant_id, terminal_id, asset, amount, status, tx_hash, settled_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [record.id, record.userId, record.merchantId, record.terminalId,
       record.asset, record.amount, record.status, record.txHash, record.settledAt]
    );

    await redis.del(`payment:pending:${paymentId}`);
    logger.info(`Payment settled: ${paymentId} tx=${txHash ?? 'off-chain'}`);

    // Advance the terminal's pending screen and notify the wallet.
    emitPaymentConfirmed(pending.terminalId, userId, {
      paymentId,
      txHash: txHash ?? '',
    });

    return record;
  }

  /**
   * Perform the on-chain transfer. Returns the tx hash, or null when on-chain
   * settlement is disabled (no PAYMENT_CONTRACT_ID) — in that case we settle in
   * the DB only, which keeps the demo flow working before contracts deploy.
   */
  private async executeSettlement(
    paymentId: string,
    userId: string,
    pending: { merchantId: string; asset: StellarAsset; amount: number }
  ): Promise<string | null> {
    if (!isOnChainEnabled()) {
      logger.warn(
        `PAYMENT_CONTRACT_ID unset — settling ${paymentId} off-chain (DB only)`
      );
      return null;
    }

    const [payer] = await db.query<{ encrypted_secret: string | null }>(
      'SELECT encrypted_secret FROM users WHERE id = $1',
      [userId]
    );
    if (!payer?.encrypted_secret) {
      throw new Error('Payer has no provisioned custodial wallet');
    }

    const [merchant] = await db.query<{ payout_address: string | null }>(
      'SELECT payout_address FROM merchants WHERE id = $1',
      [pending.merchantId]
    );
    if (!merchant?.payout_address) {
      throw new Error('Merchant has no payout address configured');
    }

    return settleOnChain({
      paymentId,
      payerSecret: decryptSecret(payer.encrypted_secret),
      merchantAddress: merchant.payout_address,
      asset: pending.asset,
      amount: pending.amount,
    });
  }

  private async markFailed(
    paymentId: string,
    userId: string,
    pending: { merchantId: string; terminalId: string; asset: StellarAsset; amount: number }
  ) {
    await db.query(
      `INSERT INTO payments (id, user_id, merchant_id, terminal_id, asset, amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'failed')
       ON CONFLICT (id) DO UPDATE SET status = 'failed'`,
      [paymentId, userId, pending.merchantId, pending.terminalId, pending.asset, pending.amount]
    );
  }

  async getById(paymentId: string) {
    const rows = await db.query<Record<string, unknown>>(
      'SELECT * FROM payments WHERE id = $1',
      [paymentId]
    );
    if (!rows.length) throw new Error('Payment not found');
    return rows[0];
  }

  async listForUser(userId: string, page: number, limit: number) {
    const offset = (page - 1) * limit;
    const rows = await db.query(
      'SELECT * FROM payments WHERE user_id = $1 ORDER BY settled_at DESC LIMIT $2 OFFSET $3',
      [userId, limit, offset]
    );
    return { data: rows, page, limit };
  }
}
