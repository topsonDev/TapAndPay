-- TapAndPay initial schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users (onboarded via Google OAuth)
CREATE TABLE IF NOT EXISTS users (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    google_id        TEXT UNIQUE NOT NULL,
    email            TEXT UNIQUE NOT NULL,
    name             TEXT NOT NULL,
    picture          TEXT,
    stellar_address  TEXT UNIQUE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Merchants
CREATE TABLE IF NOT EXISTS merchants (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id   UUID NOT NULL REFERENCES users(id),
    name       TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- NFC Terminals
CREATE TABLE IF NOT EXISTS terminals (
    id          TEXT PRIMARY KEY,  -- NFC terminal hardware ID
    merchant_id UUID NOT NULL REFERENCES merchants(id),
    label       TEXT,
    status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES users(id),
    merchant_id  UUID NOT NULL REFERENCES merchants(id),
    terminal_id  TEXT REFERENCES terminals(id),
    asset        TEXT NOT NULL,
    amount       NUMERIC(20, 7) NOT NULL,
    status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'settled', 'failed', 'refunded')),
    tx_hash      TEXT,
    settled_at   TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_merchant_id ON payments(merchant_id);
CREATE INDEX idx_payments_settled_at ON payments(settled_at DESC);
