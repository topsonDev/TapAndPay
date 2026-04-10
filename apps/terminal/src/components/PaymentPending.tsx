'use client';

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import styles from './terminal.module.css';

interface Props {
  payment: { paymentId: string; amount: number; asset: string };
  onConfirmed: () => void;
  onTimeout: () => void;
}

const TIMEOUT_MS = 60_000;

export function PaymentPending({ payment, onConfirmed, onTimeout }: Props) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:4000');
    socketRef.current = socket;

    socket.emit('terminal:join', process.env.NEXT_PUBLIC_TERMINAL_ID);
    socket.on('payment:confirmed', (data: { paymentId: string }) => {
      if (data.paymentId === payment.paymentId) onConfirmed();
    });

    const timer = setTimeout(onTimeout, TIMEOUT_MS);

    return () => {
      clearTimeout(timer);
      socket.disconnect();
    };
  }, [payment.paymentId, onConfirmed, onTimeout]);

  return (
    <div className={styles.card} style={{ textAlign: 'center' }}>
      <div className={styles.spinner} />
      <h2 className={styles.title}>Waiting for payment…</h2>
      <p className={styles.subtitle}>
        {payment.amount} {payment.asset}
      </p>
      <p className={styles.muted}>Ask the customer to tap their phone</p>
    </div>
  );
}
