#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, token, Address, Env, String, Symbol,
};

// ─── Data Types ─────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum PaymentStatus {
    Pending,
    Settled,
    Refunded,
    Failed,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct PaymentRecord {
    pub id: String,
    pub payer: Address,
    pub merchant: Address,
    pub asset: Address,
    pub amount: i128,
    pub status: PaymentStatus,
    pub timestamp: u64,
}

// ─── Storage Keys ────────────────────────────────────────────────────────────

#[contracttype]
pub enum DataKey {
    Payment(String),
    Admin,
}

// ─── Contract ────────────────────────────────────────────────────────────────

#[contract]
pub struct PaymentContract;

#[contractimpl]
impl PaymentContract {
    /// Initialize the contract with an admin address.
    pub fn initialize(env: Env, admin: Address) {
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// Execute a payment from payer to merchant.
    ///
    /// - Transfers `amount` of `asset` tokens from `payer` to `merchant`.
    /// - Records the payment on-chain for auditability.
    pub fn pay(
        env: Env,
        payment_id: String,
        payer: Address,
        merchant: Address,
        asset: Address,
        amount: i128,
    ) -> PaymentRecord {
        payer.require_auth();

        assert!(amount > 0, "Amount must be positive");

        let token_client = token::Client::new(&env, &asset);
        token_client.transfer(&payer, &merchant, &amount);

        let record = PaymentRecord {
            id: payment_id.clone(),
            payer: payer.clone(),
            merchant: merchant.clone(),
            asset: asset.clone(),
            amount,
            status: PaymentStatus::Settled,
            timestamp: env.ledger().timestamp(),
        };

        env.storage()
            .persistent()
            .set(&DataKey::Payment(payment_id), &record);

        env.events().publish(
            (Symbol::new(&env, "payment_settled"),),
            (payer, merchant, asset, amount),
        );

        record
    }

    /// Retrieve a payment record by ID.
    pub fn get_payment(env: Env, payment_id: String) -> Option<PaymentRecord> {
        env.storage()
            .persistent()
            .get(&DataKey::Payment(payment_id))
    }
}

// ─── Tests ───────────────────────────────────────────────────────────────────

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::{testutils::Address as _, Env};

    #[test]
    fn test_pay_and_retrieve() {
        let env = Env::default();
        env.mock_all_auths();

        let contract_id = env.register_contract(None, PaymentContract);
        let client = PaymentContractClient::new(&env, &contract_id);

        let admin = Address::generate(&env);
        let payer = Address::generate(&env);
        let merchant = Address::generate(&env);

        client.initialize(&admin);

        // In a full test, a mock token contract would be set up here.
        // See: soroban_sdk::testutils::token
        let _ = (payer, merchant);
    }
}
