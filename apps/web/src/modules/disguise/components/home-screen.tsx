'use client';

import { Button, EmptyState, FoundationCard, Plus, Settings } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { EXPENSE_CATEGORIES } from './add-expense-screen';
import type { ExpenseRecord } from '@/shared/storage/db';

type Props = Readonly<{
  expenses: ExpenseRecord[];
  todayTotal: number;
  monthTotal: number;
  formatAmount: (amount: number) => string;
  onAdd: () => void;
  onSettings: () => void;
}>;

export function DisguiseHomeScreen({
  expenses,
  todayTotal,
  monthTotal,
  formatAmount,
  onAdd,
  onSettings,
}: Props) {
  const t = useTranslations('disguise');
  const tCat = useTranslations('disguise.categories');
  const categoryLabel = (category: string) =>
    tCat(
      (EXPENSE_CATEGORIES as readonly string[]).includes(category) ? (category as 'food') : 'other',
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3">
        <FoundationCard title={t('summary.today')}>
          <p className="text-foreground text-2xl font-semibold tabular-nums">
            {formatAmount(todayTotal)}
          </p>
        </FoundationCard>
        <FoundationCard title={t('summary.month')}>
          <p className="text-foreground text-2xl font-semibold tabular-nums">
            {formatAmount(monthTotal)}
          </p>
        </FoundationCard>
      </div>

      <section aria-labelledby="recent-expenses" className="flex flex-col gap-3">
        <h2 id="recent-expenses" className="text-foreground text-lg font-semibold">
          {t('recent.title')}
        </h2>
        {expenses.length === 0 ? (
          <EmptyState title={t('recent.empty')} />
        ) : (
          <ul className="flex flex-col gap-2">
            {expenses.map((expense) => (
              <li
                key={expense.id}
                className="border-border flex min-h-12 items-center justify-between gap-3 rounded-md border px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-foreground truncate text-sm font-medium">
                    {expense.note?.trim() || categoryLabel(expense.category)}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {categoryLabel(expense.category)}
                    {' · '}
                    {expense.date}
                  </p>
                </div>
                <p className="text-foreground shrink-0 text-sm font-semibold tabular-nums">
                  {formatAmount(expense.amount)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="bg-background fixed inset-x-0 bottom-0 z-10 flex justify-center px-4 pt-2 pb-6">
        <div className="flex w-full max-w-md items-center gap-3">
          <Button className="min-h-14 flex-1 text-lg" onClick={onAdd}>
            <Plus aria-hidden className="size-5" />
            {t('addEntry')}
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="min-h-14 min-w-14"
            aria-label={t('settings.title')}
            onClick={onSettings}
          >
            <Settings aria-hidden className="size-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
