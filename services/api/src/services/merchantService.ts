import { v4 as uuidv4 } from 'uuid';
import { db } from '../lib/db';

export class MerchantService {
  async register(userId: string, name: string) {
    const merchantId = uuidv4();
    const rows = await db.query(
      `INSERT INTO merchants (id, owner_id, name, status)
       VALUES ($1, $2, $3, 'active')
       RETURNING *`,
      [merchantId, userId, name]
    );
    return rows[0];
  }

  async addTerminal(
    merchantId: string,
    userId: string,
    terminalId: string,
    label?: string
  ) {
    // Verify ownership
    const merchants = await db.query<{ owner_id: string }>(
      'SELECT owner_id FROM merchants WHERE id = $1',
      [merchantId]
    );
    if (!merchants.length) throw new Error('Merchant not found');
    if (merchants[0].owner_id !== userId) throw new Error('Forbidden');

    const rows = await db.query(
      `INSERT INTO terminals (id, merchant_id, label, status)
       VALUES ($1, $2, $3, 'active')
       ON CONFLICT (id) DO NOTHING
       RETURNING *`,
      [terminalId, merchantId, label ?? null]
    );
    return rows[0];
  }

  async getById(merchantId: string) {
    const rows = await db.query('SELECT * FROM merchants WHERE id = $1', [merchantId]);
    if (!rows.length) throw new Error('Merchant not found');
    return rows[0];
  }
}
