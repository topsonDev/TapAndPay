import { Pool, PoolClient } from 'pg';
import { logger } from './logger';

class Database {
  private pool: Pool | null = null;

  async connect(): Promise<void> {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await this.pool.query('SELECT 1');
    logger.info('PostgreSQL connected');
  }

  async query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]> {
    const result = await this.pool!.query(sql, params);
    return result.rows as T[];
  }

  async transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool!.connect();
    try {
      await client.query('BEGIN');
      const result = await fn(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async disconnect(): Promise<void> {
    await this.pool?.end();
    logger.info('PostgreSQL disconnected');
  }
}

export const db = new Database();
