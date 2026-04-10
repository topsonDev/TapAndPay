import { create } from 'zustand';
import { apiClient } from '../lib/apiClient';

interface Payment {
  id: string;
  merchantId: string;
  asset: string;
  amount: number;
  status: string;
  settledAt: string;
}

interface PaymentState {
  payments: Payment[];
  loading: boolean;
  fetchPayments: () => Promise<void>;
  confirmPayment: (paymentId: string) => Promise<void>;
}

export const usePaymentStore = create<PaymentState>((set) => ({
  payments: [],
  loading: false,

  fetchPayments: async () => {
    set({ loading: true });
    try {
      const data = await apiClient.get<{ data: Payment[] }>('/payments');
      set({ payments: data.data });
    } finally {
      set({ loading: false });
    }
  },

  confirmPayment: async (paymentId: string) => {
    await apiClient.post(`/payments/${paymentId}/confirm`, {});
    set((state) => ({
      payments: state.payments.map((p) =>
        p.id === paymentId ? { ...p, status: 'settled' } : p
      ),
    }));
  },
}));
