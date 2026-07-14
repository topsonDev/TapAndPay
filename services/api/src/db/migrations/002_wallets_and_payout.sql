-- Custodial wallet secrets + merchant payout addresses
-- (added for on-chain settlement + custodial wallet provisioning)

-- Encrypted custodial secret for each user's Stellar keypair.
-- Stored as base64(iv || authTag || ciphertext) from AES-256-GCM.
-- The plaintext secret seed MUST never be persisted.
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS encrypted_secret TEXT;

-- Where a merchant receives funds. May be a classic G... address or a C...
-- contract address. Defaults to null until the merchant configures payout.
ALTER TABLE merchants
    ADD COLUMN IF NOT EXISTS payout_address TEXT;

-- Backfill tx_hash column already exists on payments (001); nothing to do.
