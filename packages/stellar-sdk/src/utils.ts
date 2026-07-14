import { StrKey, Asset } from '@stellar/stellar-sdk';
import type { StellarAsset } from '@tapandpay/types';
import { ASSET_ISSUERS, type Network } from './constants';

export function isValidStellarAddress(address: string): boolean {
  return StrKey.isValidEd25519PublicKey(address);
}

export function formatAmount(stroops: string | number): string {
  return (Number(stroops) / 1e7).toFixed(7);
}

/**
 * Convert a decimal asset amount (e.g. 12.5 USDC) to stroop-precision integer
 * string (7 decimals) suitable for i128 contract args. Avoids float drift by
 * operating on the string representation.
 */
export function toStroops(amount: number | string): string {
  const [whole, frac = ''] = String(amount).split('.');
  const fracPadded = (frac + '0000000').slice(0, 7);
  const sign = whole.startsWith('-') ? '-' : '';
  const wholeAbs = whole.replace('-', '') || '0';
  return (sign + (BigInt(wholeAbs) * 10_000_000n + BigInt(fracPadded || '0')).toString());
}

export function parseAsset(asset: StellarAsset, network: Network = 'testnet'): Asset {
  if (asset === 'XLM') return Asset.native();
  const issuers = ASSET_ISSUERS[network === 'mainnet' ? 'mainnet' : 'testnet'];
  const issuer = issuers[asset as 'USDC' | 'EURC'];
  return new Asset(asset, issuer);
}
