import { View, Text, StyleSheet } from 'react-native';
import { useEffect } from 'react';
import { usePaymentStore } from '../store/paymentStore';
import { PaymentRow } from './PaymentRow';

export function RecentPayments() {
  const { payments, fetchPayments } = usePaymentStore();

  useEffect(() => {
    fetchPayments();
  }, []);

  const recent = payments.slice(0, 5);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recent Activity</Text>
      {recent.length === 0 ? (
        <Text style={styles.empty}>No transactions yet</Text>
      ) : (
        recent.map((p) => <PaymentRow key={p.id} payment={p} />)
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { color: '#FFFFFF', fontWeight: '700', fontSize: 16, marginBottom: 12 },
  empty: { color: '#8888AA', fontSize: 14 },
});
