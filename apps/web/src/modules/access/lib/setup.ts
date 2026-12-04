import {
  deriveKek,
  fromBase64,
  generateDek,
  PBKDF2_ITERATIONS,
  randomBytes,
  toBase64,
  unwrapDek,
  wrapDek,
} from '@bruh/crypto';
import { pbkdf2Hash } from './pbkdf2';
import { setDek } from './session';
import {
  CFG_ALT,
  CFG_FAIL,
  CFG_MAIN,
  readVaultConfig,
  shredVaultData,
  writeSetting,
  type DuressConfig,
  type VaultConfig,
} from './vault-config';

export const MIN_PIN_LENGTH = 6;

export function validatePins(realPin: string, duressPin: string): 'tooShort' | 'same' | 'ok' {
  if (realPin.length < MIN_PIN_LENGTH || duressPin.length < MIN_PIN_LENGTH) return 'tooShort';
  if (realPin === duressPin) return 'same';
  return 'ok';
}

/** Creates a brand-new vault, stores neutral config rows, and unlocks the session. */
export async function createVault(realPin: string, duressPin: string): Promise<void> {
  const dek = await generateDek();
  const salt = await randomBytes(16);
  const kek = await deriveKek(realPin, salt);
  const wdek = await wrapDek(dek, kek);

  const main: VaultConfig = {
    v: 1,
    salt: await toBase64(salt),
    it: PBKDF2_ITERATIONS,
    wdek,
    vid: globalThis.crypto.randomUUID(),
  };

  const duressSalt = await randomBytes(16);
  const alt: DuressConfig = {
    salt: await toBase64(duressSalt),
    it: PBKDF2_ITERATIONS,
    hash: await pbkdf2Hash(duressPin, duressSalt),
  };

  await writeSetting(CFG_MAIN, main);
  await writeSetting(CFG_ALT, alt);
  await writeSetting(CFG_FAIL, { n: 0 });
  setDek(dek);
}

/** Re-wraps the DEK with a new PIN after verifying the old one. Data is not re-encrypted. */
export async function changePin(oldPin: string, newPin: string): Promise<boolean> {
  const main = await readVaultConfig();
  if (!main) return false;

  let dek: CryptoKey;
  try {
    const oldKek = await deriveKek(oldPin, await fromBase64(main.salt), main.it);
    dek = await unwrapDek(main.wdek, oldKek);
  } catch {
    return false;
  }

  const salt = await randomBytes(16);
  const kek = await deriveKek(newPin, salt);
  const wdek = await wrapDek(dek, kek);
  await writeSetting(CFG_MAIN, { ...main, salt: await toBase64(salt), wdek });
  return true;
}

/** Deletes everything: vault keys, encrypted content, and expenses. Fresh-install state. */
export async function deleteEverything(): Promise<void> {
  await shredVaultData();
  const { db } = await import('@/shared/storage/db');
  await db.settings.clear();
  await db.expenses.clear();
}

/**
 * Re-wraps an arbitrary DEK under the given PIN after verifying the PIN against the
 * current vault config. Used by backup import to adopt the backup DEK without
 * changing the survivor's PIN.
 */
export async function rewrapVaultDek(pin: string, newDek: CryptoKey): Promise<boolean> {
  const main = await readVaultConfig();
  if (!main) return false;

  try {
    const currentKek = await deriveKek(pin, await fromBase64(main.salt), main.it);
    await unwrapDek(main.wdek, currentKek);
  } catch {
    return false;
  }

  const salt = await randomBytes(16);
  const kek = await deriveKek(pin, salt);
  const wdek = await wrapDek(newDek, kek);
  await writeSetting(CFG_MAIN, { ...main, salt: await toBase64(salt), wdek });
  return true;
}
