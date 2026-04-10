#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, token, Address, Env, String, Symbol,
};

// ─── Data Types ─────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum EscrowStatus {
    Locked,
    Released,
    Refunded,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct EscrowRecord {
    pub id: String,
    pub payer: Address,
    pub merchant: Address,
    pub asset: Address,
    pub amount: i128,
    pub status: EscrowStatus,
    pub expiry: u64,
}

#[contracttype]
pub enum DataKey {
    Escrow(String),
    Admin,
}

// ─── Contract ────────────────────────────────────────────────────────────────

#[contract]
pub struct EscrowContract;

#[contractimpl]
impl EscrowContract {
    pub fn initialize(env: Env, admin: Address) {
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// Lock funds in escrow for a pending NFC payment.
    /// Funds are held by the contract until `release` or `refund` is called.
    pub fn lock(
        env: Env,
        escrow_id: String,
        payer: Address,
        merchant: Address,
        asset: Address,
        amount: i128,
        ttl_seconds: u64,
    ) -> EscrowRecord {
        payer.require_auth();
        assert!(amount > 0, "Amount must be positive");

        let contract_address = env.current_contract_address();
        let token_client = token::Client::new(&env, &asset);
        token_client.transfer(&payer, &contract_address, &amount);

        let expiry = env.ledger().timestamp() + ttl_seconds;
        let record = EscrowRecord {
            id: escrow_id.clone(),
            payer: payer.clone(),
            merchant: merchant.clone(),
            asset: asset.clone(),
            amount,
            status: EscrowStatus::Locked,
            expiry,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Escrow(escrow_id), &record);

        env.events()
            .publish((Symbol::new(&env, "escrow_locked"),), (payer, amount));

        record
    }

    /// Release escrowed funds to the merchant after NFC confirmation.
    pub fn release(env: Env, escrow_id: String, admin: Address) -> EscrowRecord {
        admin.require_auth();
        Self::require_admin(&env, &admin);

        let mut record: EscrowRecord = env
            .storage()
            .persistent()
            .get(&DataKey::Escrow(escrow_id.clone()))
            .expect("Escrow not found");

        assert!(
            record.status == EscrowStatus::Locked,
            "Escrow not in Locked state"
        );

        let token_client = token::Client::new(&env, &record.asset);
        let contract_address = env.current_contract_address();
        token_client.transfer(&contract_address, &record.merchant, &record.amount);

        record.status = EscrowStatus::Released;
        env.storage()
            .persistent()
            .set(&DataKey::Escrow(escrow_id), &record);

        env.events().publish(
            (Symbol::new(&env, "escrow_released"),),
            (record.merchant.clone(), record.amount),
        );

        record
    }

    /// Refund escrowed funds back to payer (timeout or cancellation).
    pub fn refund(env: Env, escrow_id: String) -> EscrowRecord {
        let mut record: EscrowRecord = env
            .storage()
            .persistent()
            .get(&DataKey::Escrow(escrow_id.clone()))
            .expect("Escrow not found");

        assert!(
            record.status == EscrowStatus::Locked,
            "Escrow not in Locked state"
        );
        assert!(
            env.ledger().timestamp() >= record.expiry,
            "Escrow has not expired yet"
        );

        let token_client = token::Client::new(&env, &record.asset);
        let contract_address = env.current_contract_address();
        token_client.transfer(&contract_address, &record.payer, &record.amount);

        record.status = EscrowStatus::Refunded;
        env.storage()
            .persistent()
            .set(&DataKey::Escrow(escrow_id), &record);

        record
    }

    pub fn get_escrow(env: Env, escrow_id: String) -> Option<EscrowRecord> {
        env.storage()
            .persistent()
            .get(&DataKey::Escrow(escrow_id))
    }

    fn require_admin(env: &Env, caller: &Address) {
        let admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("Admin not set");
        assert!(admin == *caller, "Caller is not admin");
    }
}
