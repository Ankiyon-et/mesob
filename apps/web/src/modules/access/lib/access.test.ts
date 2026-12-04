import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '@/shared/storage/db';
import { createVault, deleteEverything, validatePins } from './setup';
import { clearDek, getDek } from './session';
import { failureDelay, tryUnlock } from './unlock';
import { hasVault } from './vault-config';

const REAL_PIN = '123456';
const DURESS_PIN = '654321';

beforeEach(async () => {
  await db.delete();
  await db.open();
  clearDek();
});

describe('validatePins', () => {
  it('rejects short pins and identical pins', () => {
    expect(validatePins('12345', DURESS_PIN)).toBe('tooShort');
    expect(validatePins(REAL_PIN, REAL_PIN)).toBe('same');
    expect(validatePins(REAL_PIN, DURESS_PIN)).toBe('ok');
  });
});

describe('vault setup and unlock', () => {
  it('creates a vault and unlocks with the real PIN', async () => {
    expect(await hasVault()).toBe(false);
    await createVault(REAL_PIN, DURESS_PIN);
    expect(await hasVault()).toBe(true);
    expect(getDek()).not.toBeNull();

    clearDek();
    expect(await tryUnlock(REAL_PIN)).toBe('real');
    expect(getDek()).not.toBeNull();
  });

  it('returns none for a wrong PIN and tracks progressive delays', async () => {
    await createVault(REAL_PIN, DURESS_PIN);
    clearDek();
    expect(await tryUnlock('000000')).toBe('none');
    expect(getDek()).toBeNull();
    expect(failureDelay(0)).toBe(0);
    expect(failureDelay(4)).toBe(0);
    expect(failureDelay(5)).toBe(2_000);
    expect(failureDelay(10)).toBe(10_000);
  });

  it('duress PIN shreds the vault and real data is unrecoverable afterwards', async () => {
    await createVault(REAL_PIN, DURESS_PIN);
    clearDek();

    expect(await tryUnlock(DURESS_PIN)).toBe('duress');
    expect(getDek()).not.toBeNull();

    // The vault config is gone: neither PIN can ever unlock again.
    expect(await hasVault()).toBe(false);
    clearDek();
    expect(await tryUnlock(REAL_PIN)).toBe('none');
    expect(await tryUnlock(DURESS_PIN)).toBe('none');
    expect(await db.records.count()).toBe(0);
    expect(await db.files.count()).toBe(0);
  });

  it('stored config rows contain no plaintext key material or revealing names', async () => {
    await createVault(REAL_PIN, DURESS_PIN);
    const keys = await db.settings.toCollection().primaryKeys();
    for (const key of keys) {
      expect(String(key)).not.toMatch(/vault|pin|duress|dek|key/i);
    }
  });

  it('deleteEverything leaves no records, files, or settings behind', async () => {
    await createVault(REAL_PIN, DURESS_PIN);
    await db.expenses.add({
      amount: 10,
      category: 'food',
      date: '2026-12-04',
      createdAt: new Date().toISOString(),
    });
    await deleteEverything();
    expect(await db.settings.count()).toBe(0);
    expect(await db.records.count()).toBe(0);
    expect(await db.files.count()).toBe(0);
    expect(await db.expenses.count()).toBe(0);
  });
});
