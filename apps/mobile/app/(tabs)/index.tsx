import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useWalletStore } from '../../store/walletStore';
import { BalanceCard } from '../../components/BalanceCard';
import { RecentPayments } from '../../components/RecentPayments';

export default function HomeScreen() {
  const { balances, address } = useWalletStore();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Good morning</Text>
        <Text style={styles.address} numberOfLines={1} ellipsizeMode="middle">
          {address ?? 'Loading...'}
        </Text>
      </View>

      <BalanceCard balances={balances} />
      <RecentPayments />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F23' },
  header: { padding: 24, paddingTop: 12 },
  greeting: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  address: { color: '#8888AA', fontSize: 12, marginTop: 4 },
});
