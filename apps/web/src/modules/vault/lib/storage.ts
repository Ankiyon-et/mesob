import type { VaultFileRecord, VaultRecord } from '@/shared/storage/db';
import { db } from '@/shared/storage/db';
import { useAppStore } from '@/shared/app-state/store';

/**
 * Storage backend abstraction. In decoy mode everything lives in memory only:
 * nothing the decoy touches is ever written to IndexedDB, so a crypto-shredded
 * device shows no trace of vault-shaped activity after reload.
 */
export interface VaultStorage {
  listRecords(): Promise<VaultRecord[]>;
  putRecord(record: VaultRecord): Promise<void>;
  deleteRecords(ids: string[]): Promise<void>;
  clearRecords(): Promise<void>;
  getFile(id: string): Promise<VaultFileRecord | undefined>;
  listFiles(): Promise<VaultFileRecord[]>;
  putFile(file: VaultFileRecord): Promise<void>;
  deleteFiles(ids: string[]): Promise<void>;
}

const dexieStorage: VaultStorage = {
  async listRecords() {
    return db.records.orderBy('createdAt').toArray();
  },
  async putRecord(record) {
    await db.records.put(record);
  },
  async deleteRecords(ids) {
    await db.records.bulkDelete(ids);
  },
  async clearRecords() {
    await db.records.clear();
    await db.files.clear();
  },
  async getFile(id) {
    return db.files.get(id);
  },
  async listFiles() {
    return db.files.toArray();
  },
  async putFile(file) {
    await db.files.put(file);
  },
  async deleteFiles(ids) {
    await db.files.bulkDelete(ids);
  },
};

type MemoryState = {
  records: Map<string, VaultRecord>;
  files: Map<string, VaultFileRecord>;
};

let memoryState: MemoryState | null = null;

export function memoryBackend(): { storage: VaultStorage; state: MemoryState } {
  if (!memoryState) {
    memoryState = { records: new Map(), files: new Map() };
  }
  const state = memoryState;
  return {
    state,
    storage: {
      async listRecords() {
        return [...state.records.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      },
      async putRecord(record) {
        state.records.set(record.id, record);
      },
      async deleteRecords(ids) {
        for (const id of ids) state.records.delete(id);
      },
      async clearRecords() {
        state.records.clear();
        state.files.clear();
      },
      async getFile(id) {
        return state.files.get(id);
      },
      async listFiles() {
        return [...state.files.values()];
      },
      async putFile(file) {
        state.files.set(file.id, file);
      },
      async deleteFiles(ids) {
        for (const id of ids) state.files.delete(id);
      },
    },
  };
}

/** Clears the in-memory decoy backend. Called on lock so decoy content evaporates. */
export function resetMemoryBackend() {
  memoryState = null;
}

export function currentStorage(): VaultStorage {
  return useAppStore.getState().mode === 'decoy' ? memoryBackend().storage : dexieStorage;
}
