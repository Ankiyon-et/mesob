import Dexie, { type Table } from 'dexie';

export type ExpenseRecord = Readonly<{
  id?: number;
  date: string;
  category: string;
  amount: number;
  note?: string;
  createdAt: string;
}>;

export type SettingRecord = Readonly<{
  key: string;
  value: unknown;
}>;

export type VaultRecord = Readonly<{
  id: string;
  kind: string;
  createdAt: string;
  prevId?: string;
  iv: string;
  ciphertext: string;
  chainHash: string;
}>;

export type VaultFileRecord = Readonly<{
  id: string;
  iv: string;
  data: ArrayBuffer;
}>;

export class BirrNotesDatabase extends Dexie {
  expenses!: Table<ExpenseRecord, number>;
  settings!: Table<SettingRecord, string>;
  records!: Table<VaultRecord, string>;
  files!: Table<VaultFileRecord, string>;

  constructor() {
    super('birr-notes');
    this.version(1).stores({
      expenses: '++id, date, category',
      settings: 'key',
      records: 'id, kind, createdAt, prevId',
      files: 'id',
    });
  }
}

export const db = new BirrNotesDatabase();

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false;
  return navigator.storage.persist();
}
