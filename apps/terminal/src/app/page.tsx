'use client';

import { useState } from 'react';
import { PaymentEntry } from '../components/PaymentEntry';
import { PaymentPending } from '../components/PaymentPending';
import { PaymentSuccess } from '../components/PaymentSuccess';

type TerminalState = 'idle' | 'pending' | 'success' | 'failed';

// interface PendingPayment {
//   paymentId: string;
//   amount: number;
//   asset: string;
// }

// export default function TerminalPage() {
//   const [state, setState] = useState<TerminalState>('idle');
//   const [payment, setPayment] = useState<PendingPayment | null>(null);

//   const handleInitiate = (p: PendingPayment) => {
//     setPayment(p);
//     setState('pending');
//   };

//   const handleSuccess = () => setState('success');
//   const handleReset = () => {
//     setState('idle');
//     setPayment(null);
//   };

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {state === 'idle' && <PaymentEntry onInitiate={handleInitiate} />}
      {state === 'pending' && payment && (
        <PaymentPending payment={payment} onConfirmed={handleSuccess} onTimeout={handleReset} />
      )}
      {state === 'success' && payment && (
        <PaymentSuccess payment={payment} onDone={handleReset} />
      )}
    </main>
  );
}
