import { v4 as uuidv4 } from 'uuid';
import { db } from '../lib/db';
import { redis } from '../lib/redis';
import { logger } from '../lib/logger';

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

    const pending = JSON.parse(raw);

    // TODO: call Soroban payment contract via stellar-sdk
    // const txHash = await stellarClient.executePayment(...)

    const record = {
      id: paymentId,
      userId,
      merchantId: pending.merchantId,
      terminalId: pending.terminalId,
      asset: pending.asset,
      amount: pending.amount,
      status: 'settled',
      settledAt: new Date().toISOString(),
    };

    await db.query(
      `INSERT INTO payments (id, user_id, merchant_id, terminal_id, asset, amount, status, settled_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [record.id, record.userId, record.merchantId, record.terminalId,
       record.asset, record.amount, record.status, record.settledAt]
    );

    await redis.del(`payment:pending:${paymentId}`);
    logger.info(`Payment settled: ${paymentId}`);

    return record;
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
