import 'dotenv/config';
import { NfcBridge } from './bridge';
import { SimulatorReader } from './readers/simulator';
import { PcscReader } from './readers/pcsc';
import type { NfcReader } from './readers/types';
import { logger } from './logger';

function selectReader(): NfcReader {
  const kind = process.env.NFC_READER ?? 'simulator';
  switch (kind) {
    case 'pcsc':
      return new PcscReader();
    case 'simulator':
      return new SimulatorReader();
    default:
      throw new Error(`Unknown NFC_READER: ${kind}`);
  }
}

async function main() {
  const apiUrl = process.env.API_WS_URL ?? 'http://localhost:4000';
  const reader = selectReader();
  const bridge = new NfcBridge(reader, apiUrl);

  await bridge.start();

  const shutdown = async () => {
    logger.info('Shutting down NFC bridge…');
    await bridge.stop();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  logger.error(`NFC bridge failed to start: ${err.message}`);
  process.exit(1);
});
