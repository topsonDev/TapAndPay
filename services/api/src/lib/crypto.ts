import crypto from 'crypto';

/**
 * Envelope encryption for custodial Stellar secret seeds.
 *
 * HALFWAY BUILD: the key is derived from WALLET_ENCRYPTION_KEY in the env. In
 * production this should be a data key issued by a KMS (AWS KMS / GCP KMS /
 * HashiCorp Vault) so the master key never lives in the app process.
 * TODO(kms): replace deriveKey() with a KMS Decrypt call.
 */

const ALGO = 'aes-256-gcm';

function deriveKey(): Buffer {
  const secret = process.env.WALLET_ENCRYPTION_KEY;
  if (!secret) {
    throw new Error('WALLET_ENCRYPTION_KEY is not set');
  }
  // Normalize any-length secret to 32 bytes. A raw 32-byte key is preferred.
  return crypto.createHash('sha256').update(secret).digest();
}

/** Encrypt plaintext → base64(iv || authTag || ciphertext). */
export function encryptSecret(plaintext: string): string {
  const key = deriveKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, ciphertext]).toString('base64');
}

/** Reverse of encryptSecret. Throws if the payload is tampered with. */
export function decryptSecret(payload: string): string {
  const key = deriveKey();
  const raw = Buffer.from(payload, 'base64');
  const iv = raw.subarray(0, 12);
  const authTag = raw.subarray(12, 28);
  const ciphertext = raw.subarray(28);
  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString(
    'utf8'
  );
}
