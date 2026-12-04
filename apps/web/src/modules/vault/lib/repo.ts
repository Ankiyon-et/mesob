import type { IncidentPayload } from '@bruh/contracts';
import {
  CHAIN_GENESIS,
  decryptBlob,
  decryptJson,
  encryptBlob,
  encryptJson,
  nextChainHash,
  verifyChain,
} from '@bruh/crypto';
import { getDek } from '../../access';
import type { VaultRecord } from '@/shared/storage/db';
import { payloadHash, verifyPayloadHash } from './payload';
import { currentStorage } from './storage';

export type VaultEntry = Readonly<{
  entryId: string;
  recordId: string;
  kind: 'incident';
  createdAt: string;
  payload: IncidentPayload;
}>;

function requireDek(): CryptoKey {
  const dek = getDek();
  if (!dek) throw new Error('Vault is locked');
  return dek;
}

function uuid(): string {
  return globalThis.crypto.randomUUID();
}

async function chainHead(records: readonly VaultRecord[]): Promise<string> {
  const latest = records.at(-1);
  return latest ? latest.chainHash : CHAIN_GENESIS;
}

async function writeEnvelope(
  dek: CryptoKey,
  kind: VaultRecord['kind'],
  payload: Record<string, unknown>,
): Promise<VaultRecord> {
  const storage = currentStorage();
  const records = await storage.listRecords();
  const createdAt = new Date().toISOString();
  const { iv, ciphertext } = await encryptJson(dek, payload);
  const prev = records.at(-1);
  const record: VaultRecord = {
    id: uuid(),
    kind,
    createdAt,
    prevId: prev?.id,
    iv,
    ciphertext,
    chainHash: await nextChainHash(await chainHead(records), iv, ciphertext, createdAt),
  };
  await storage.putRecord(record);
  return record;
}

/** Decrypts every record envelope and returns the latest version per entry id. */
async function decryptAll(dek: CryptoKey) {
  const storage = currentStorage();
  const records = await storage.listRecords();
  const versions = new Map<string, { record: VaultRecord; payload: IncidentPayload }>();
  for (const record of records) {
    try {
      const payload = await decryptJson<IncidentPayload & { entryId?: string }>(dek, {
        iv: record.iv,
        ciphertext: record.ciphertext,
      });
      const entryId = payload.entryId ?? record.id;
      const existing = versions.get(entryId);
      if (!existing || existing.record.createdAt < record.createdAt) {
        versions.set(entryId, { record, payload });
      }
    } catch {
      // Envelopes that fail to decrypt (e.g. decoy DEK mismatch) are skipped, never logged.
    }
  }
  return { records, versions };
}

export async function addEntry(
  input: Omit<IncidentPayload, 'plaintextSha256' | 'mediaIds'> & { mediaIds?: string[] },
): Promise<string> {
  const dek = requireDek();
  const entryId = uuid();
  const base = { ...input, entryId, mediaIds: input.mediaIds ?? [] };
  const payload = { ...base, plaintextSha256: await payloadHash(base) };
  await writeEnvelope(dek, 'incident', payload);
  return entryId;
}

export async function listEntries(): Promise<VaultEntry[]> {
  const dek = requireDek();
  const { versions } = await decryptAll(dek);
  return [...versions.entries()]
    .map(([entryId, { record, payload }]) => ({
      entryId,
      recordId: record.id,
      kind: 'incident' as const,
      createdAt: record.createdAt,
      payload,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getEntry(entryId: string): Promise<VaultEntry | null> {
  const entries = await listEntries();
  return entries.find((entry) => entry.entryId === entryId) ?? null;
}

/** Creates a new envelope version and keeps the old one, per the audit-trail design. */
export async function updateEntry(
  entryId: string,
  input: Omit<IncidentPayload, 'plaintextSha256' | 'mediaIds'> & { mediaIds?: string[] },
): Promise<void> {
  const dek = requireDek();
  const base = { ...input, entryId, mediaIds: input.mediaIds ?? [] };
  const payload = { ...base, plaintextSha256: await payloadHash(base) };
  await writeEnvelope(dek, 'incident', payload);
}

export async function deleteEntry(entryId: string): Promise<void> {
  const dek = requireDek();
  const { versions } = await decryptAll(dek);
  const storage = currentStorage();
  const recordIds = [...versions.entries()]
    .filter(([id]) => id === entryId)
    .map(([, { record }]) => record.id);
  // Every version of the entry must go, not just the latest.
  const allRecords = await storage.listRecords();
  const toDelete: string[] = [...recordIds];
  for (const record of allRecords) {
    if (toDelete.includes(record.id)) continue;
    try {
      const payload = await decryptJson<{ entryId?: string }>(dek, {
        iv: record.iv,
        ciphertext: record.ciphertext,
      });
      if ((payload.entryId ?? record.id) === entryId) toDelete.push(record.id);
    } catch {
      // skip undecryptable rows
    }
  }
  await storage.deleteRecords([...new Set(toDelete)]);
}

export async function deleteAll(): Promise<void> {
  await currentStorage().clearRecords();
}

export type IntegrityResult = Readonly<{
  chainOk: boolean;
  payloadsOk: boolean;
}>;

/** Verifies the hash chain over ciphertexts and the plaintext hash inside each payload. */
export async function verifyIntegrity(): Promise<IntegrityResult> {
  const dek = requireDek();
  const storage = currentStorage();
  const records = await storage.listRecords();
  const chainOk = await verifyChain(
    records.map(({ iv, ciphertext, createdAt, chainHash }) => ({
      iv,
      ciphertext,
      createdAt,
      chainHash,
    })),
  );
  let payloadsOk = true;
  for (const record of records) {
    try {
      const payload = await decryptJson<Record<string, unknown>>(dek, {
        iv: record.iv,
        ciphertext: record.ciphertext,
      });
      if (!(await verifyPayloadHash(payload))) payloadsOk = false;
    } catch {
      payloadsOk = false;
    }
  }
  return { chainOk, payloadsOk };
}

/** Latest chain hash — the value a survivor could preserve externally as a chain head. */
export async function latestChainHead(): Promise<string | null> {
  const records = await currentStorage().listRecords();
  return records.at(-1)?.chainHash ?? null;
}

export async function saveMedia(data: ArrayBuffer | Uint8Array): Promise<string> {
  const dek = requireDek();
  const id = uuid();
  const { iv, ciphertext } = await encryptBlob(dek, data);
  const bytes = Uint8Array.from(atob(ciphertext), (char) => char.charCodeAt(0));
  await currentStorage().putFile({ id, iv, data: bytes.buffer as ArrayBuffer });
  return id;
}

export async function loadMedia(id: string): Promise<ArrayBuffer | null> {
  const dek = requireDek();
  const file = await currentStorage().getFile(id);
  if (!file) return null;
  const { toBase64 } = await import('@bruh/crypto');
  return decryptBlob(dek, { iv: file.iv, ciphertext: await toBase64(new Uint8Array(file.data)) });
}
export type RawVaultDump = Readonly<{
  records: VaultRecord[];
  files: { id: string; iv: string; data: ArrayBuffer }[];
}>;

/** Raw encrypted rows for backup export. Content stays ciphertext end-to-end. */
export async function exportRawVault(): Promise<RawVaultDump> {
  const storage = currentStorage();
  const records = await storage.listRecords();
  const files = (await storage.listFiles()).map((file) => ({
    id: file.id,
    iv: file.iv,
    data: file.data,
  }));
  return { records: [...records], files };
}

/** Replaces all encrypted rows with the given dump (used by backup import). */
export async function importRawVault(dump: RawVaultDump): Promise<void> {
  const storage = currentStorage();
  await storage.clearRecords();
  for (const record of dump.records) await storage.putRecord(record);
  for (const file of dump.files) {
    await storage.putFile({ id: file.id, iv: file.iv, data: file.data });
  }
}
