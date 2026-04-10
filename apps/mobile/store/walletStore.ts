import { create } from 'zustand';
import { apiClient } from '../lib/apiClient';

interface Balance {
  asset: string;
  balance: string;
}

interface WalletState {
  address: string | null;
  balances: Balance[];
  loading: boolean;
  fetchBalances: () => Promise<void>;
}

export const useWalletStore = create<WalletState>((set) => ({
  address: null,
  balances: [],
  loading: false,
  fetchBalances: async () => {
    set({ loading: true });
    try {
      const data = await apiClient.get<{ address: string; balances: Balance[] }>(
        '/wallets/me'
      );
      set({ balances: data.balances, address: data.address });
    } finally {
      set({ loading: false });
    }
  },
}));
