import { useState, useEffect } from 'react';
import NfcManager, { NfcTech, Ndef } from 'react-native-nfc-manager';
import { apiClient } from '../lib/apiClient';

interface PendingPayment {
  paymentId: string;
  merchant: string;
  amount: number;
  asset: string;
}

export function useNFC() {
  const [isReady, setIsReady] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    NfcManager.start()
      .then(() => setIsReady(true))
      .catch(() => setIsReady(false));

    return () => {
      NfcManager.cancelTechnologyRequest().catch(() => {});
    };
  }, []);

  const startScan = async (): Promise<PendingPayment> => {
    setIsScanning(true);
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);
      const tag = await NfcManager.getTag();

      if (!tag?.ndefMessage?.length) {
        throw new Error('No NDEF data found on tag');
      }

      // Terminal encodes: tapandpay://pay?terminalId=XXX&merchantId=YYY
      const uri = Ndef.uri.decodePayload(
        tag.ndefMessage[0].payload as Uint8Array
      );

      const url = new URL(uri);
      const terminalId = url.searchParams.get('terminalId') ?? '';
      const merchantId = url.searchParams.get('merchantId') ?? '';
      const asset = (url.searchParams.get('asset') ?? 'XLM') as 'XLM' | 'USDC' | 'EURC';
      const amount = parseFloat(url.searchParams.get('amount') ?? '0');

      const response = await apiClient.post<PendingPayment>('/payments/initiate', {
        terminalId,
        merchantId,
        asset,
        amount,
      });

      return response;
    } finally {
      setIsScanning(false);
      await NfcManager.cancelTechnologyRequest();
    }
  };

  const stopScan = async () => {
    setIsScanning(false);
    await NfcManager.cancelTechnologyRequest();
  };

  return { isReady, isScanning, startScan, stopScan };
}
