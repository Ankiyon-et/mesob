import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '@/shared/storage/db';
import {
  addExpense,
  listRecentExpenses,
  sameDay,
  sameMonth,
  seedExpensesIfEmpty,
  sumExpenses,
} from './expenses';

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe('expenses', () => {
  it('seeds realistic cover expenses only once', async () => {
    await seedExpensesIfEmpty();
    const count = await db.expenses.count();
    expect(count).toBeGreaterThanOrEqual(10);
    await seedExpensesIfEmpty();
    expect(await db.expenses.count()).toBe(count);
  });

  it('adds and lists expenses newest-first', async () => {
    await addExpense({ amount: 40, category: 'food', date: '2026-12-01' });
    await addExpense({ amount: 20, category: 'coffee', date: '2026-12-03' });
    const recent = await listRecentExpenses();
    expect(recent[0]).toMatchObject({ amount: 20 });
    expect(recent[1]).toMatchObject({ amount: 40 });
  });

  it('sums today and month correctly', () => {
    const day = new Date('2026-12-04T10:00:00Z');
    const expenses = [
      { amount: 10, category: 'food', date: '2026-12-04', createdAt: '' },
      { amount: 20, category: 'food', date: '2026-12-02', createdAt: '' },
      { amount: 30, category: 'food', date: '2026-11-30', createdAt: '' },
    ];
    expect(sumExpenses(expenses, (e) => sameDay(e.date, day))).toBe(10);
    expect(sumExpenses(expenses, (e) => sameMonth(e.date, day))).toBe(30);
  });
});
