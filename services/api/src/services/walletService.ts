import { Horizon } from '@stellar/stellar-sdk';

const server = new Horizon.Server(
  process.env.STELLAR_HORIZON_URL ?? 'https://horizon-testnet.stellar.org'
);

export class WalletService {
  async getBalances(stellarAddress: string) {
    const account = await server.loadAccount(stellarAddress);
    return account.balances.map((b) => ({
      asset: b.asset_type === 'native' ? 'XLM' : `${b.asset_code}:${b.asset_issuer}`,
      balance: b.balance,
    }));
  }

  async getTransactions(stellarAddress: string, cursor?: string) {
    let builder = server
      .transactions()
      .forAccount(stellarAddress)
      .order('desc')
      .limit(20);

    if (cursor) builder = builder.cursor(cursor);

    const page = await builder.call();
    return {
      records: page.records,
      nextCursor: page.records.at(-1)?.paging_token,
    };
  }
}
