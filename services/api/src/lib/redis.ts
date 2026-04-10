import { createClient } from 'redis';
import { logger } from './logger';

const client = createClient({ url: process.env.REDIS_URL });

client.on('error', (err) => logger.error('Redis error', err));

export const redis = {
  connect: () => client.connect(),
  disconnect: () => client.quit(),
  get: (key: string) => client.get(key),
  set: (key: string, value: string, ttlSeconds?: number) =>
    ttlSeconds
      ? client.set(key, value, { EX: ttlSeconds })
      : client.set(key, value),
  del: (key: string) => client.del(key),
};
