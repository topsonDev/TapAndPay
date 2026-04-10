import {
  Horizon,
  Keypair,
  TransactionBuilder,
  BASE_FEE,
  Operation,
  Memo,
} from '@stellar/stellar-sdk';
import { NETWORKS, type Network } from './constants';
import { parseAsset } from './utils';
import type { StellarAsset } from '@tapandpay/types';

export class StellarClient {
  private server: Horizon.Server;
  private networkPassphrase: string;

  constructor(network: Network = 'testnet') {
    const config = NETWORKS[network];
    this.server = new Horizon.Server(config.horizonUrl);
    this.networkPassphrase = config.networkPassphrase;
  }

  /**
   * Build and submit a payment transaction.
   * The caller is responsible for signing with the payer's keypair.
   */
  async sendPayment(params: {
    senderKeypair: Keypair;
    destinationAddress: string;
    asset: StellarAsset;
    amount: string;
    memo?: string;
  }): Promise<Horizon.HorizonApi.SubmitTransactionResponse> {
    const account = await this.server.loadAccount(params.senderKeypair.publicKey());
    const stellarAsset = parseAsset(params.asset);

    const txBuilder = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(
        Operation.payment({
          destination: params.destinationAddress,
          asset: stellarAsset,
          amount: params.amount,
        })
      )
      .setTimeout(30);

    if (params.memo) {
      txBuilder.addMemo(Memo.text(params.memo));
    }

    const tx = txBuilder.build();
    tx.sign(params.senderKeypair);

    return this.server.submitTransaction(tx);
  }

  async loadAccount(address: string) {
    return this.server.loadAccount(address);
  }

  async getTransactions(address: string, cursor?: string) {
    let builder = this.server
      .transactions()
      .forAccount(address)
      .order('desc')
      .limit(20);
    if (cursor) builder = builder.cursor(cursor);
    return builder.call();
  }
}
