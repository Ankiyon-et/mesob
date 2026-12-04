import 'fake-indexeddb/auto';
import { generateDek } from '@bruh/crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { setDek, clearDek } from '../../access';
import { db } from '@/shared/storage/db';
import { resetAppStore } from '@/shared/app-state/store';
import {
  addEntry,
  deleteAll,
  deleteEntry,
  getEntry,
  latestChainHead,
  listEntries,
  saveMedia,
  loadMedia,
  updateEntry,
  verifyIntegrity,
} from './repo';
import { resetMemoryBackend } from './storage';

async function setupUnlockedVault() {
  const dek = await generateDek();
  setDek(dek);
}

beforeEach(async () => {
  await db.delete();
  await db.open();
  clearDek();
  resetAppStore();
  resetMemoryBackend();
});

describe('vault repository', () => {
  it('adds and lists entries with only ciphertext at rest', async () => {
    await setupUnlockedVault();
    const entryId = await addEntry({
      title: 'Secret title',
      description: 'Sensitive body',
      tags: ['other'],
    });

    const rows = await db.records.toArray();
    expect(rows.length).toBe(1);
    expect(rows[0]!.ciphertext).not.toContain('Secret title');
    expect(rows[0]!.ciphertext).not.toContain('Sensitive body');
    expect(rows[0]!.chainHash).toMatch(/^[a-f0-9]{64}$/);

    const entries = await listEntries();
    expect(entries.length).toBe(1);
    expect(entries[0]!.payload.title).toBe('Secret title');
    expect(entries[0]!.entryId).toBe(entryId);
  });

  it('update keeps the old envelope version', async () => {
    await setupUnlockedVault();
    const entryId = await addEntry({ title: 'V1', description: 'one', tags: [] });
    await updateEntry(entryId, { title: 'V2', description: 'two', tags: [] });

    expect(await db.records.count()).toBe(2);
    const entry = await getEntry(entryId);
    expect(entry?.payload.title).toBe('V2');
  });

  it('chain verification passes and detects tampering', async () => {
    await setupUnlockedVault();
    await addEntry({ title: 'One', description: 'a', tags: [] });
    await addEntry({ title: 'Two', description: 'b', tags: [] });

    const ok = await verifyIntegrity();
    expect(ok.chainOk).toBe(true);
    expect(ok.payloadsOk).toBe(true);

    // Tamper with one record: integrity must fail.
    const rows = await db.records.toArray();
    await db.records.update(rows[0]!.id, { ciphertext: rows[0]!.ciphertext.slice(0, -4) + 'AAAA' });
    const tampered = await verifyIntegrity();
    expect(tampered.chainOk).toBe(false);
  });

  it('chain head is available for external preservation', async () => {
    await setupUnlockedVault();
    expect(await latestChainHead()).toBeNull();
    await addEntry({ title: 'One', description: 'a', tags: [] });
    expect(await latestChainHead()).toMatch(/^[a-f0-9]{64}$/);
  });

  it('deleteEntry removes every version', async () => {
    await setupUnlockedVault();
    const entryId = await addEntry({ title: 'V1', description: 'one', tags: [] });
    await updateEntry(entryId, { title: 'V2', description: 'two', tags: [] });
    await deleteEntry(entryId);
    expect(await db.records.count()).toBe(0);
  });

  it('media round-trips as ciphertext', async () => {
    await setupUnlockedVault();
    const original = new Uint8Array([1, 2, 3, 250, 251, 252]);
    const id = await saveMedia(original);
    const file = await db.files.get(id);
    expect(file).toBeDefined();
    expect([...new Uint8Array(file!.data)]).not.toEqual([...original]);

    const restored = await loadMedia(id);
    expect([...new Uint8Array(restored!)]).toEqual([...original]);
  });

  it('deleteAll clears records and files', async () => {
    await setupUnlockedVault();
    await addEntry({ title: 'One', description: 'a', tags: [] });
    await saveMedia(new Uint8Array([1]));
    await deleteAll();
    expect(await db.records.count()).toBe(0);
    expect(await db.files.count()).toBe(0);
  });

  it('decoy mode writes nothing to IndexedDB', async () => {
    await setupUnlockedVault();
    const { useAppStore } = await import('@/shared/app-state/store');
    useAppStore.getState().unlock('decoy');

    await addEntry({ title: 'Decoy entry', description: 'harmless', tags: [] });
    expect(await listEntries()).not.toHaveLength(0);
    expect(await db.records.count()).toBe(0);
    expect(await db.files.count()).toBe(0);
  });
});
