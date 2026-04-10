'use client';

import { useState } from 'react';
import styles from './terminal.module.css';

interface Props {
  onInitiate: (payment: { paymentId: string; amount: number; asset: string }) => void;
}

const ASSETS = ['XLM', 'USDC', 'EURC'] as const;

export function PaymentEntry({ onInitiate }: Props) {
  const [amount, setAmount] = useState('');
  const [asset, setAsset] = useState<'XLM' | 'USDC' | 'EURC'>('USDC');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payments/initiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          terminalId: process.env.NEXT_PUBLIC_TERMINAL_ID,
          merchantId: process.env.NEXT_PUBLIC_MERCHANT_ID,
          asset,
          amount: parseFloat(amount),
        }),
      });
      const data = await res.json();
      onInitiate({ paymentId: data.paymentId, amount: parseFloat(amount), asset });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>TapAndPay Terminal</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.label}>Amount</label>
        <input
          className={styles.input}
          type="number"
          step="0.0001"
          min="0.0001"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          required
        />

        <label className={styles.label}>Asset</label>
        <div className={styles.assetGroup}>
          {ASSETS.map((a) => (
            <button
              type="button"
              key={a}
              className={`${styles.assetBtn} ${asset === a ? styles.assetBtnActive : ''}`}
              onClick={() => setAsset(a)}
            >
              {a}
            </button>
          ))}
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Initiating…' : 'Request Payment'}
        </button>
      </form>
    </div>
  );
}
