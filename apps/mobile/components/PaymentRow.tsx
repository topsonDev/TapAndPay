import { View, Text, StyleSheet } from 'react-native';

interface Payment {
  id: string;
  merchantId: string;
  asset: string;
  amount: number;
  status: string;
  settledAt: string;
}

export function PaymentRow({ payment }: { payment: Payment }) {
  const isSettled = payment.status === 'settled';
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.merchant}>{payment.merchantId}</Text>
        <Text style={styles.date}>{new Date(payment.settledAt).toLocaleDateString()}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>
          -{payment.amount} {payment.asset}
        </Text>
        <Text style={[styles.status, isSettled ? styles.settled : styles.pending]}>
          {payment.status}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#1A1A3E',
    borderRadius: 12,
    marginBottom: 8,
  },
  left: {},
  right: { alignItems: 'flex-end' },
  merchant: { color: '#FFFFFF', fontWeight: '600' },
  date: { color: '#8888AA', fontSize: 12, marginTop: 2 },
  amount: { color: '#FFFFFF', fontWeight: '600' },
  status: { fontSize: 11, marginTop: 2 },
  settled: { color: '#4ADE80' },
  pending: { color: '#FBBF24' },
});
