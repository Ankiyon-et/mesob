import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { addEntry, listEntries, resetMemoryBackend, verifyIntegrity } from '../../vault';
import { clearDek, createVault, tryUnlock } from '../../access';
import { db } from '@/shared/storage/db';
import { resetAppStore } from '@/shared/app-state/store';
import { createBackup, importBackup } from './backup';

const PIN = '123456';
const DURESS = '654321';

beforeEach(async () => {
  await db.delete();
  await db.open();
  clearDek();
  resetAppStore();
  resetMemoryBackend();
});

describe('encrypted backup', () => {
  it('round-trips: backup → wipe → setup → import restores entries and chain verifies', async () => {
    await createVault(PIN, DURESS);
    await addEntry({ title: 'Important entry', description: 'secret body', tags: ['other'] });
    const json = await createBackup('backup-passphrase');
    expect(json).not.toContain('Important entry');
    expect(json).not.toContain('secret body');
    expect(JSON.parse(json).format).toBe('hh-backup/v1');

    // Wipe everything and set up a fresh vault.
    await db.settings.clear();
    await db.records.clear();
    clearDek();
    await createVault(PIN, DURESS);
    expect(await listEntries()).toHaveLength(0);

    expect(await importBackup(json, 'wrong-pass', PIN)).toBe('badPassphrase');
    expect(await importBackup(json, 'backup-passphrase', '000000')).toBe('badPin');
    expect(await importBackup(json, 'backup-passphrase', PIN)).toBe('ok');

    const entries = await listEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0]!.payload.title).toBe('Important entry');

    const integrity = await verifyIntegrity();
    expect(integrity.chainOk).toBe(true);
    expect(integrity.payloadsOk).toBe(true);

    // The PIN still unlocks the vault after relock.
    clearDek();
    expect(await tryUnlock(PIN)).toBe('real');
    expect((await listEntries())[0]!.payload.title).toBe('Important entry');
  });

  it('rejects invalid backup files', async () => {
    await createVault(PIN, DURESS);
    expect(await importBackup('not json', 'x'.repeat(8), PIN)).toBe('invalid');
    expect(await importBackup('{"format":"other"}', 'x'.repeat(8), PIN)).toBe('invalid');
  });
});
