import { View, Text, StyleSheet } from 'react-native';

interface Balance {
  asset: string;
  balance: string;
}

export function BalanceCard({ balances }: { balances: Balance[] }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Your Balances</Text>
      {balances.length === 0 ? (
        <Text style={styles.empty}>No balances found</Text>
      ) : (
        balances.map((b) => (
          <View key={b.asset} style={styles.row}>
            <Text style={styles.asset}>{b.asset}</Text>
            <Text style={styles.amount}>{parseFloat(b.balance).toFixed(4)}</Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A1A3E',
    borderRadius: 16,
    padding: 20,
    margin: 16,
  },
  label: { color: '#8888AA', fontSize: 12, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
  asset: { color: '#FFFFFF', fontWeight: '600' },
  amount: { color: '#6C63FF', fontWeight: '600' },
  empty: { color: '#8888AA', fontSize: 14 },
});
