#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, Address, Env, String, Symbol, Vec,
};

// ─── Data Types ─────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum MerchantStatus {
    Active,
    Suspended,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Merchant {
    pub id: String,
    pub owner: Address,
    pub name: String,
    pub status: MerchantStatus,
    pub registered_at: u64,
    pub terminal_ids: Vec<String>,
}

#[contracttype]
pub enum DataKey {
    Merchant(String),
    Admin,
}

// ─── Contract ────────────────────────────────────────────────────────────────

#[contract]
pub struct MerchantRegistryContract;

#[contractimpl]
impl MerchantRegistryContract {
    pub fn initialize(env: Env, admin: Address) {
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// Register a new merchant with a unique ID.
    pub fn register(
        env: Env,
        merchant_id: String,
        owner: Address,
        name: String,
    ) -> Merchant {
        owner.require_auth();

        let merchant = Merchant {
            id: merchant_id.clone(),
            owner: owner.clone(),
            name,
            status: MerchantStatus::Active,
            registered_at: env.ledger().timestamp(),
            terminal_ids: Vec::new(&env),
        };

        env.storage()
            .persistent()
            .set(&DataKey::Merchant(merchant_id), &merchant);

        env.events().publish(
            (Symbol::new(&env, "merchant_registered"),),
            (owner,),
        );

        merchant
    }

    /// Register a terminal NFC ID under a merchant.
    pub fn add_terminal(
        env: Env,
        merchant_id: String,
        owner: Address,
        terminal_id: String,
    ) -> Merchant {
        owner.require_auth();

        let mut merchant: Merchant = env
            .storage()
            .persistent()
            .get(&DataKey::Merchant(merchant_id.clone()))
            .expect("Merchant not found");

        assert!(merchant.owner == owner, "Not the merchant owner");
        merchant.terminal_ids.push_back(terminal_id);

        env.storage()
            .persistent()
            .set(&DataKey::Merchant(merchant_id), &merchant);

        merchant
    }

    /// Suspend a merchant (admin only).
    pub fn suspend(env: Env, merchant_id: String, admin: Address) -> Merchant {
        admin.require_auth();
        Self::require_admin(&env, &admin);

        let mut merchant: Merchant = env
            .storage()
            .persistent()
            .get(&DataKey::Merchant(merchant_id.clone()))
            .expect("Merchant not found");

        merchant.status = MerchantStatus::Suspended;
        env.storage()
            .persistent()
            .set(&DataKey::Merchant(merchant_id), &merchant);

        merchant
    }

    pub fn get_merchant(env: Env, merchant_id: String) -> Option<Merchant> {
        env.storage()
            .persistent()
            .get(&DataKey::Merchant(merchant_id))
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
