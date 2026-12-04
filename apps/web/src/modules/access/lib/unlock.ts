import { deriveKek, fromBase64, generateDek, unwrapDek } from '@bruh/crypto';
import { pbkdf2Hash, verifierEqual } from './pbkdf2';
import { setDek } from './session';
import {
  CFG_FAIL,
  readDuressConfig,
  readFailCounter,
  readVaultConfig,
  shredVaultData,
  writeSetting,
} from './vault-config';

export type UnlockResult = 'real' | 'duress' | 'none';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Progressive delay in milliseconds based on the hidden failure counter. */
export function failureDelay(failures: number): number {
  if (failures >= 10) return 10_000;
  if (failures >= 5) return 2_000;
  return 0;
}

/**
 * Attempts a vault unlock. Always derives both the real KEK and the duress verifier
 * and always attempts the DEK unwrap, so real/duress/wrong attempts perform
 * indistinguishable work.
 */
export async function tryUnlock(digits: string): Promise<UnlockResult> {
  const [main, alt, fail] = await Promise.all([
    readVaultConfig(),
    readDuressConfig(),
    readFailCounter(),
  ]);
  if (!main || !alt) return 'none';

  const failures = fail?.n ?? 0;
  const [kek, duressHash] = await Promise.all([
    deriveKek(digits, await fromBase64(main.salt), main.it),
    pbkdf2Hash(digits, await fromBase64(alt.salt), alt.it),
  ]);

  const delay = failureDelay(failures);
  if (delay > 0) await sleep(delay);

  let realDek: CryptoKey | null = null;
  try {
    realDek = await unwrapDek(main.wdek, kek);
  } catch {
    realDek = null;
  }

  if (realDek) {
    setDek(realDek);
    await writeSetting(CFG_FAIL, { n: 0 });
    return 'real';
  }

  if (verifierEqual(duressHash, alt.hash)) {
    // Crypto-shred: destroy the real keys first, then all encrypted content.
    await shredVaultData();
    // The decoy exists in memory only; nothing recoverable is ever written.
    setDek(await generateDek());
    return 'duress';
  }

  await writeSetting(CFG_FAIL, { n: failures + 1 });
  return 'none';
}
