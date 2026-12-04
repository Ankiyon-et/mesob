import {
  deriveKek,
  fromBase64,
  PBKDF2_ITERATIONS,
  randomBytes,
  toBase64,
  unwrapDek,
  wrapDek,
  type EncryptedData,
} from '@bruh/crypto';
import { exportRawVault, importRawVault, type RawVaultDump } from '../../vault';
import { getDek, rewrapVaultDek, setDek } from '../../access';

export const BACKUP_FORMAT = 'hh-backup/v1';
export const MIN_PASSPHRASE_LENGTH = 8;

export type BackupFile = Readonly<{
  format: typeof BACKUP_FORMAT;
  wrappedDek: EncryptedData;
  salt: string;
  iterations: number;
  envelopes: RawVaultDump['records'];
  files: { id: string; iv: string; data: string }[];
}>;

/** Re-wraps the session DEK with a passphrase and serializes the encrypted vault. */
export async function createBackup(passphrase: string): Promise<string> {
  const dek = getDek();
  if (!dek) throw new Error('Vault is locked');
  if (passphrase.length < MIN_PASSPHRASE_LENGTH) throw new Error('Passphrase too short');

  const salt = await randomBytes(16);
  const kek = await deriveKek(passphrase, salt);
  const wrappedDek = await wrapDek(dek, kek);
  const dump = await exportRawVault();

  const backup: BackupFile = {
    format: BACKUP_FORMAT,
    wrappedDek,
    salt: await toBase64(salt),
    iterations: PBKDF2_ITERATIONS,
    envelopes: dump.records,
    files: await Promise.all(
      dump.files.map(async (file) => ({
        id: file.id,
        iv: file.iv,
        data: await toBase64(new Uint8Array(file.data)),
      })),
    ),
  };
  return JSON.stringify(backup);
}

export type ImportResult = 'ok' | 'badPassphrase' | 'badPin' | 'invalid';

/**
 * Restores a backup into the current vault. The backup DEK becomes the vault DEK,
 * re-wrapped with the survivor's current PIN (which is why the PIN is required):
 * the unlock PIN never changes, and imported data opens with it afterwards.
 *
 * Importing requires an unlocked vault. After a full device wipe the flow is:
 * set up a new PIN, open the vault, then import.
 */
export async function importBackup(
  json: string,
  passphrase: string,
  currentPin: string,
): Promise<ImportResult> {
  let backup: BackupFile;
  try {
    backup = JSON.parse(json) as BackupFile;
  } catch {
    return 'invalid';
  }
  if (backup.format !== BACKUP_FORMAT || !backup.wrappedDek || !backup.salt) return 'invalid';

  const { hasVault } = await import('../../access');
  if (!(await hasVault())) return 'invalid';

  let backupDek: CryptoKey;
  try {
    const kek = await deriveKek(passphrase, await fromBase64(backup.salt), backup.iterations);
    backupDek = await unwrapDek(backup.wrappedDek, kek);
  } catch {
    return 'badPassphrase';
  }

  if (!(await rewrapVaultDek(currentPin, backupDek))) return 'badPin';

  const files: RawVaultDump['files'] = await Promise.all(
    backup.files.map(async (file) => ({
      id: file.id,
      iv: file.iv,
      data: (await fromBase64(file.data)).buffer as ArrayBuffer,
    })),
  );

  await importRawVault({ records: backup.envelopes, files });
  setDek(backupDek);
  return 'ok';
}
