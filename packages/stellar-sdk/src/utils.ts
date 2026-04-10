import { StrKey, Asset } from '@stellar/stellar-sdk';
import type { StellarAsset } from '@tapandpay/types';
import { ASSET_ISSUERS, type Network } from './constants';

export function isValidStellarAddress(address: string): boolean {
  return StrKey.isValidEd25519PublicKey(address);
}

export function formatAmount(stroops: string | number): string {
  return (Number(stroops) / 1e7).toFixed(7);
}

export function parseAsset(asset: StellarAsset, network: Network = 'testnet'): Asset {
  if (asset === 'XLM') return Asset.native();
  const issuers = ASSET_ISSUERS[network === 'mainnet' ? 'mainnet' : 'testnet'];
  const issuer = issuers[asset as 'USDC' | 'EURC'];
  return new Asset(asset, issuer);
}
