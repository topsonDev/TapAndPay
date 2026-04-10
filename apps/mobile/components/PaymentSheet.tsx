import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { usePaymentStore } from '../store/paymentStore';

interface Props {
  payment: {
    paymentId: string;
    merchant: string;
    amount: number;
    asset: string;
  };
  onConfirm: () => void;
  onCancel: () => void;
}

export function PaymentSheet({ payment, onConfirm, onCancel }: Props) {
  const { confirmPayment } = usePaymentStore();

  const handleConfirm = async () => {
    await confirmPayment(payment.paymentId);
    onConfirm();
  };

  return (
    <Modal transparent animationType="slide" visible>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.merchant}>{payment.merchant}</Text>
          <Text style={styles.amount}>
            {payment.amount.toFixed(4)} {payment.asset}
          </Text>
          <Text style={styles.note}>Confirm payment via Stellar</Text>

          <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
            <Text style={styles.confirmText}>Confirm & Pay</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: '#1A1A3E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 32,
    alignItems: 'center',
  },
  merchant: { color: '#8888AA', fontSize: 14, marginBottom: 8 },
  amount: { color: '#FFFFFF', fontSize: 40, fontWeight: '700', marginBottom: 8 },
  note: { color: '#8888AA', fontSize: 12, marginBottom: 32 },
  confirmBtn: {
    backgroundColor: '#6C63FF',
    width: '100%',
    padding: 16,
    borderRadius: 50,
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  cancelBtn: { padding: 12 },
  cancelText: { color: '#8888AA', fontSize: 14 },
});
