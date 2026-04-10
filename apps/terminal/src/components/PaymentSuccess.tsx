'use client';

import { useEffect } from 'react';
import styles from './terminal.module.css';

interface Props {
  payment: { paymentId: string; amount: number; asset: string };
  onDone: () => void;
}

export function PaymentSuccess({ payment, onDone }: Props) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className={styles.card} style={{ textAlign: 'center' }}>
      <div className={styles.successIcon}>✓</div>
      <h2 className={styles.title}>Payment Received</h2>
      <p className={styles.subtitle}>
        {payment.amount} {payment.asset}
      </p>
      <p className={styles.muted}>Settled on Stellar · ID: {payment.paymentId.slice(0, 8)}…</p>
    </div>
  );
}
