import {
  Account,
  Address,
  Contract,
  Keypair,
  TransactionBuilder,
  BASE_FEE,
  nativeToScVal,
  scValToNative,
  rpc,
  xdr,
} from '@stellar/stellar-sdk';
import { NETWORKS, type Network } from './constants';

export interface ExecutePaymentParams {
  /** UUID string used as the on-chain payment id. */
  paymentId: string;
  /** Keypair that authorizes and pays for the transaction (the payer). */
  payerKeypair: Keypair;
  /** Stellar address (G...) or contract address (C...) of the merchant. */
  merchantAddress: string;
  /** SAC (Stellar Asset Contract) address of the asset being transferred. */
  assetContractId: string;
  /** Amount in stroops (7-decimal fixed point), as a string to avoid precision loss. */
  amountStroops: string;
}

export interface ExecutePaymentResult {
  txHash: string;
  ledger: number;
  status: 'settled';
}

/**
 * Thin client for invoking the TapAndPay Soroban contracts over soroban-rpc.
 *
 * This implements the real prepare → sign → send → poll flow. What it does NOT
 * do yet (halfway build):
 *   - Resolve the asset SAC address from an asset symbol. Callers pass it in.
 *   - Handle per-user custodial signing key retrieval — the caller supplies the
 *     Keypair. Wiring that to a KMS is tracked in authService/walletService.
 *   - Fee-bump / sponsored transactions for gasless UX.
 */
export class SorobanClient {
  private server: rpc.Server;
  private networkPassphrase: string;
  private paymentContractId: string;

  constructor(opts: { network?: Network; paymentContractId: string }) {
    const network = opts.network ?? 'testnet';
    const config = NETWORKS[network];
    this.server = new rpc.Server(config.rpcUrl, {
      allowHttp: config.rpcUrl.startsWith('http://'),
    });
    this.networkPassphrase = config.networkPassphrase;
    this.paymentContractId = opts.paymentContractId;
  }

  /**
   * Invoke `PaymentContract::pay`, transferring `amount` of the asset from the
   * payer to the merchant and recording the payment on-chain.
   *
   * Returns the settled transaction hash once the ledger closes.
   */
  async executePayment(params: ExecutePaymentParams): Promise<ExecutePaymentResult> {
    const contract = new Contract(this.paymentContractId);
    const source = await this.server.getAccount(params.payerKeypair.publicKey());

    const args = [
      nativeToScVal(params.paymentId, { type: 'string' }),
      new Address(params.payerKeypair.publicKey()).toScVal(),
      new Address(params.merchantAddress).toScVal(),
      new Address(params.assetContractId).toScVal(),
      nativeToScVal(BigInt(params.amountStroops), { type: 'i128' }),
    ];

    const built = new TransactionBuilder(source, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(contract.call('pay', ...args))
      .setTimeout(30)
      .build();

    // Simulate to populate the Soroban footprint + auth, then assemble.
    const prepared = await this.server.prepareTransaction(built);
    prepared.sign(params.payerKeypair);

    const sent = await this.server.sendTransaction(prepared);
    if (sent.status === 'ERROR') {
      throw new Error(
        `Soroban submit failed: ${JSON.stringify(sent.errorResult ?? sent)}`
      );
    }

    const result = await this.pollTransaction(sent.hash);
    return { txHash: sent.hash, ledger: result.ledger, status: 'settled' };
  }

  /**
   * Read a payment record back from the contract. Returns null if not found.
   */
  async getPayment(paymentId: string): Promise<unknown | null> {
    const contract = new Contract(this.paymentContractId);
    // Simulation does not submit, so a locally-constructed source account with a
    // dummy sequence is sufficient — no on-ledger lookup or funding required.
    const source = new Account(Keypair.random().publicKey(), '0');

    const tx = new TransactionBuilder(source, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(
        contract.call('get_payment', nativeToScVal(paymentId, { type: 'string' }))
      )
      .setTimeout(30)
      .build();

    const sim = await this.server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(sim)) return null;
    const retval = sim.result?.retval;
    return retval ? scValToNative(retval) : null;
  }

  private async pollTransaction(
    hash: string,
    { attempts = 15, intervalMs = 1000 } = {}
  ): Promise<{ ledger: number }> {
    for (let i = 0; i < attempts; i++) {
      const res = await this.server.getTransaction(hash);
      if (res.status === rpc.Api.GetTransactionStatus.SUCCESS) {
        return { ledger: res.ledger };
      }
      if (res.status === rpc.Api.GetTransactionStatus.FAILED) {
        throw new Error(
          `Transaction ${hash} failed on-chain: ${JSON.stringify(
            (res as { resultXdr?: xdr.TransactionResult }).resultXdr ?? res
          )}`
        );
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    throw new Error(`Transaction ${hash} not confirmed after ${attempts} attempts`);
  }
}
