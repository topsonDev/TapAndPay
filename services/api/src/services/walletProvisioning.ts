import { Keypair } from '@tapandpay/stellar-sdk';
import { encryptSecret } from '../lib/crypto';
import { logger } from '../lib/logger';

export interface ProvisionedWallet {
  publicKey: string;
  encryptedSecret: string;
}

/**
 * Generate a fresh custodial Stellar keypair for a new user and return the
 * public address plus the encrypted secret to persist. The plaintext secret is
 * only ever held in this function's scope.
 *
 * HALFWAY BUILD — funding is not done here. A brand-new Stellar account does not
 * exist on-ledger until it receives the base reserve. Before this wallet can
 * transact you must fund it:
 *   - testnet/futurenet: hit friendbot (see fundAccount below)
 *   - mainnet: send XLM from the platform account (PLATFORM_KEYPAIR_SECRET)
 * TODO(funding): call fundAccount() after provisioning, behind a job/queue so a
 * slow friendbot doesn't block signup.
 */
export function provisionWallet(): ProvisionedWallet {
  const keypair = Keypair.random();
  const encryptedSecret = encryptSecret(keypair.secret());
  logger.info(`Provisioned custodial wallet ${keypair.publicKey()}`);
  return { publicKey: keypair.publicKey(), encryptedSecret };
}

/**
 * Fund a newly provisioned account so it exists on-ledger.
 *
 * On test networks this uses friendbot. On mainnet friendbot does not exist —
 * TODO(funding): replace with a create_account op from the platform keypair.
 */
export async function fundAccount(publicKey: string): Promise<boolean> {
  const network = process.env.STELLAR_NETWORK ?? 'testnet';
  if (network === 'mainnet') {
    logger.warn(`fundAccount called on mainnet for ${publicKey} — not implemented`);
    return false;
  }

  const friendbot =
    network === 'futurenet'
      ? 'https://friendbot-futurenet.stellar.org'
      : 'https://friendbot.stellar.org';

  try {
    const res = await fetch(`${friendbot}?addr=${encodeURIComponent(publicKey)}`);
    if (!res.ok) {
      logger.warn(`Friendbot funding failed for ${publicKey}: HTTP ${res.status}`);
      return false;
    }
    logger.info(`Funded ${publicKey} via friendbot`);
    return true;
  } catch (err) {
    logger.warn(`Friendbot funding error for ${publicKey}`, err);
    return false;
  }
}
