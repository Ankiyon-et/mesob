import { db, type ExpenseRecord } from '@/shared/storage/db';

export type ExpenseInput = Readonly<{
  amount: number;
  category: string;
  note?: string;
  date?: string;
}>;

export async function addExpense(input: ExpenseInput): Promise<number> {
  return db.expenses.add({
    amount: input.amount,
    category: input.category,
    note: input.note,
    date: input.date ?? new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
  });
}

export async function listRecentExpenses(limit = 30): Promise<ExpenseRecord[]> {
  return db.expenses.orderBy('date').reverse().limit(limit).toArray();
}

export function sameDay(isoDate: string, day: Date): boolean {
  return isoDate === day.toISOString().slice(0, 10);
}

export function sameMonth(isoDate: string, day: Date): boolean {
  return isoDate.slice(0, 7) === day.toISOString().slice(0, 7);
}

export function sumExpenses(
  expenses: readonly ExpenseRecord[],
  filter: (e: ExpenseRecord) => boolean,
) {
  return expenses.filter(filter).reduce((total, expense) => total + expense.amount, 0);
}

/** Realistic cover entries so the app never looks empty or freshly installed. */
export async function seedExpensesIfEmpty(): Promise<void> {
  if ((await db.expenses.count()) > 0) return;

  const now = new Date();
  const daysAgo = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  };

  const seeds: Array<Omit<ExpenseRecord, 'id'>> = [
    { amount: 85, category: 'food', note: 'Injera and shiro', date: daysAgo(0) },
    { amount: 30, category: 'transport', note: 'Minibus to merkato', date: daysAgo(0) },
    { amount: 50, category: 'coffee', date: daysAgo(1) },
    { amount: 100, category: 'phone', note: 'Airtime', date: daysAgo(1) },
    { amount: 240, category: 'market', note: 'Vegetables for the week', date: daysAgo(2) },
    { amount: 60, category: 'food', note: 'Bread and eggs', date: daysAgo(3) },
    { amount: 45, category: 'transport', date: daysAgo(3) },
    { amount: 15, category: 'coffee', date: daysAgo(4) },
    { amount: 500, category: 'market', note: 'Teff flour 5kg', date: daysAgo(5) },
    { amount: 120, category: 'food', note: 'Lunch with coworkers', date: daysAgo(6) },
    { amount: 35, category: 'transport', note: 'Bajaj', date: daysAgo(7) },
    { amount: 200, category: 'phone', note: 'Weekly data package', date: daysAgo(8) },
    { amount: 90, category: 'food', date: daysAgo(9) },
    { amount: 25, category: 'coffee', note: 'Macchiato', date: daysAgo(10) },
    { amount: 150, category: 'market', note: 'Spices', date: daysAgo(12) },
  ].map((seed) => ({ ...seed, createdAt: new Date(`${seed.date}T12:00:00`).toISOString() }));

  await db.expenses.bulkAdd(seeds);
}
