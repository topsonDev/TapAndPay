import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useState } from 'react';
import { useNFC } from '../../hooks/useNFC';
import { NFCAnimator } from '../../components/NFCAnimator';
import { PaymentSheet } from '../../components/PaymentSheet';

export default function PayScreen() {
  const { isReady, isScanning, startScan, stopScan } = useNFC();
  const [pendingPayment, setPendingPayment] = useState<null | {
    paymentId: string;
    merchant: string;
    amount: number;
    asset: string;
  }>(null);

  const handleScan = async () => {
    try {
      const payment = await startScan();
      setPendingPayment(payment);
    } catch (err) {
      Alert.alert('NFC Error', (err as Error).message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ready to Pay</Text>
      <Text style={styles.subtitle}>
        {isScanning ? 'Hold your phone near the terminal…' : 'Tap the button to start NFC scan'}
      </Text>

      <NFCAnimator active={isScanning} />

      <TouchableOpacity
        style={[styles.button, !isReady && styles.buttonDisabled]}
        onPress={isScanning ? stopScan : handleScan}
        disabled={!isReady}
      >
        <Text style={styles.buttonText}>{isScanning ? 'Cancel' : 'Tap to Pay'}</Text>
      </TouchableOpacity>

      {pendingPayment && (
        <PaymentSheet
          payment={pendingPayment}
          onConfirm={() => setPendingPayment(null)}
          onCancel={() => setPendingPayment(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F23', alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '700', marginBottom: 8 },
  subtitle: { color: '#8888AA', fontSize: 14, textAlign: 'center', marginBottom: 48 },
  button: {
    backgroundColor: '#6C63FF',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 50,
    marginTop: 32,
  },
  buttonDisabled: { backgroundColor: '#333356' },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
});
