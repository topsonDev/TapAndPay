import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import { usePaymentStore } from '../../store/paymentStore';
import { PaymentRow } from '../../components/PaymentRow';

export default function HistoryScreen() {
  const { payments, loading, fetchPayments } = usePaymentStore();

  useEffect(() => {
    fetchPayments();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#6C63FF" />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={payments}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <PaymentRow payment={item} />}
      ListEmptyComponent={
        <Text style={styles.empty}>No payments yet.</Text>
      }
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F23' },
  center: { flex: 1, backgroundColor: '#0F0F23', alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16 },
  empty: { color: '#8888AA', textAlign: 'center', marginTop: 48 },
});
