import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { db } from './db';

describe('neutral IndexedDB schema', () => {
  it('uses neutral database and table names', async () => {
    expect(db.name).toBe('birr-notes');
    expect(db.tables.map((table) => table.name).sort()).toEqual([
      'expenses',
      'files',
      'records',
      'settings',
    ]);
  });

  it('stores and reads a cover expense', async () => {
    await db.expenses.clear();
    const id = await db.expenses.add({
      amount: 25,
      category: 'food',
      date: '2026-12-04',
      createdAt: new Date().toISOString(),
    });

    expect(await db.expenses.get(id)).toMatchObject({ amount: 25, category: 'food' });
    await db.expenses.clear();
  });
});
