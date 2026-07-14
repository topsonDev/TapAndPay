export const NETWORKS = {
  testnet: {
    networkPassphrase: 'Test SDF Network ; September 2015',
    horizonUrl: 'https://horizon-testnet.stellar.org',
    rpcUrl: 'https://soroban-testnet.stellar.org',
  },
  futurenet: {
    networkPassphrase: 'Test SDF Future Network ; October 2022',
    horizonUrl: 'https://horizon-futurenet.stellar.org',
    rpcUrl: 'https://rpc-futurenet.stellar.org',
  },
  mainnet: {
    networkPassphrase: 'Public Global Stellar Network ; September 2015',
    horizonUrl: 'https://horizon.stellar.org',
    rpcUrl: 'https://mainnet.sorobanrpc.com',
  },
} as const;

export type Network = keyof typeof NETWORKS;

// Testnet asset issuers
export const ASSET_ISSUERS = {
  testnet: {
    USDC: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
    EURC: 'GB3Q6QDZYTHWT7E5PVS3W7FUT5GVAFC5KSZFFLPU25GO575XW5LV',
  },
  mainnet: {
    USDC: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
    EURC: 'GDHU6WRG4IEQXM5NZ4BMPKOXHW76MZM4Y2IEMFDVXBSDP6SJY4ITNPP',
  },
} as const;

/**
 * Stellar Asset Contract (SAC) addresses — the C... contract ids the Soroban
 * payment contract transfers through. These differ from the classic G... issuer
 * above and must be deployed/wrapped per network with `stellar contract asset`.
 *
 * TODO(deploy): populate real SAC ids after wrapping each asset on each network.
 * XLM has a canonical SAC per network; USDC/EURC must be wrapped from the issuer
 * above. Left empty so the app fails loudly rather than paying a wrong contract.
 */
export const ASSET_CONTRACTS = {
  testnet: {
    XLM: '',
    USDC: '',
    EURC: '',
  },
  futurenet: {
    XLM: '',
    USDC: '',
    EURC: '',
  },
  mainnet: {
    XLM: '',
    USDC: '',
    EURC: '',
  },
} as const;
