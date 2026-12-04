import { CHAIN_GENESIS, decryptJson, encryptJson, nextChainHash } from '@bruh/crypto';
import { getDek } from '../../access';
import type { VaultRecord } from '@/shared/storage/db';
import { currentStorage } from './storage';

function requireDek(): CryptoKey {
  const dek = getDek();
  if (!dek) throw new Error('Vault is locked');
  return dek;
}

export type Envelope<T> = Readonly<{
  recordId: string;
  createdAt: string;
  payload: T;
}>;

export async function writeEnvelope<T extends Record<string, unknown>>(
  kind: string,
  payload: T,
): Promise<string> {
  const dek = requireDek();
  const storage = currentStorage();
  const records = await storage.listRecords();
  const createdAt = new Date().toISOString();
  const { iv, ciphertext } = await encryptJson(dek, payload as Record<string, unknown>);
  const prev = records.at(-1);
  const head = prev ? prev.chainHash : CHAIN_GENESIS;
  const record: VaultRecord = {
    id: globalThis.crypto.randomUUID(),
    kind,
    createdAt,
    prevId: prev?.id,
    iv,
    ciphertext,
    chainHash: await nextChainHash(head, iv, ciphertext, createdAt),
  };
  await storage.putRecord(record);
  return record.id;
}

export async function listEnvelopes<T>(kind: string): Promise<Envelope<T>[]> {
  const dek = requireDek();
  const storage = currentStorage();
  const records = await storage.listRecords();
  const result: Envelope<T>[] = [];
  for (const record of records) {
    if (record.kind !== kind) continue;
    try {
      const payload = await decryptJson<T>(dek, { iv: record.iv, ciphertext: record.ciphertext });
      result.push({ recordId: record.id, createdAt: record.createdAt, payload });
    } catch {
      // undecryptable envelopes are skipped, never logged
    }
  }
  return result;
}

export async function deleteEnvelope(recordId: string): Promise<void> {
  const storage = currentStorage();
  await storage.deleteRecords([recordId]);
}
