import type { EncryptedData } from '@bruh/crypto';
import { db } from '@/shared/storage/db';

/** Neutral storage keys — nothing in IndexedDB may hint at what these contain. */
export const CFG_MAIN = 'cfg_main';
export const CFG_ALT = 'cfg_alt';
export const CFG_FAIL = 'cfg_fail';
export const CFG_PREF = 'cfg_pref';

export type VaultConfig = Readonly<{
  v: 1;
  salt: string;
  it: number;
  wdek: EncryptedData;
  vid: string;
}>;

export type DuressConfig = Readonly<{
  salt: string;
  it: number;
  hash: string;
}>;

export type FailCounter = Readonly<{ n: number }>;

async function readSetting<T>(key: string): Promise<T | undefined> {
  const row = await db.settings.get(key);
  return row?.value as T | undefined;
}

export async function writeSetting(key: string, value: unknown): Promise<void> {
  await db.settings.put({ key, value });
}

export const readVaultConfig = () => readSetting<VaultConfig>(CFG_MAIN);
export const readDuressConfig = () => readSetting<DuressConfig>(CFG_ALT);
export const readFailCounter = () => readSetting<FailCounter>(CFG_FAIL);

export async function hasVault(): Promise<boolean> {
  return (await readVaultConfig()) !== undefined;
}

/** Permanently removes every key and all encrypted content. Unrecoverable by design. */
export async function shredVaultData(): Promise<void> {
  await db.settings.delete(CFG_MAIN);
  await db.settings.delete(CFG_ALT);
  await db.records.clear();
  await db.files.clear();
}
