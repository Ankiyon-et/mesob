'use client';

import {
  Bus,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  Coffee,
  EmptyState,
  Plus,
  Settings,
  ShoppingBag,
  Smartphone,
  Tag,
  Utensils,
} from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import type { ComponentType } from 'react';
import { formatDate } from '@/shared/lib/format-date';
import { EXPENSE_CATEGORIES } from './add-expense-screen';
import type { ExpenseRecord } from '@/shared/storage/db';

const CATEGORY_ICONS: Record<
  string,
  ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  food: Utensils,
  transport: Bus,
  coffee: Coffee,
  phone: Smartphone,
  market: ShoppingBag,
  other: Tag,
};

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
  const locale = useLocale();
  const categoryLabel = (category: string) =>
    tCat(
      (EXPENSE_CATEGORIES as readonly string[]).includes(category) ? (category as 'food') : 'other',
    );

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-start md:gap-6">
      <div className="flex flex-col gap-4 md:sticky md:top-24 md:col-span-5">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
          <Card className="border-primary/20 bg-primary/5 min-w-0 overflow-hidden shadow-xs">
            <CardHeader className="p-4 pb-1">
              <CardDescription className="text-xs font-medium">
                {t('summary.today')}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-foreground text-base font-bold tracking-tight break-words tabular-nums sm:text-xl md:text-2xl">
                {formatAmount(todayTotal)}
              </p>
            </CardContent>
          </Card>
          <Card className="min-w-0 overflow-hidden shadow-xs">
            <CardHeader className="p-4 pb-1">
              <CardDescription className="text-xs font-medium">
                {t('summary.month')}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-foreground text-base font-bold tracking-tight break-words tabular-nums sm:text-xl md:text-2xl">
                {formatAmount(monthTotal)}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="border-border bg-background/95 fixed inset-x-0 bottom-0 z-10 flex justify-center border-t px-4 pt-3 pb-5 backdrop-blur-xs md:static md:inset-auto md:block md:border-t-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
          <div className="flex w-full max-w-md items-center gap-3 md:max-w-none">
            <Button className="min-h-13 flex-1 text-base font-semibold shadow-sm" onClick={onAdd}>
              <Plus aria-hidden className="size-5" />
              {t('addEntry')}
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="min-h-13 min-w-13"
              aria-label={t('settings.title')}
              onClick={onSettings}
            >
              <Settings aria-hidden className="size-5" />
            </Button>
          </div>
        </div>
      </div>

      <section aria-labelledby="recent-expenses" className="flex flex-col gap-3 md:col-span-7">
        <h2 id="recent-expenses" className="text-foreground text-base font-semibold">
          {t('recent.title')}
        </h2>
        {expenses.length === 0 ? (
          <EmptyState title={t('recent.empty')} />
        ) : (
          <ul className="flex flex-col gap-2">
            {expenses.map((expense) => {
              const Icon = CATEGORY_ICONS[expense.category] ?? Tag;
              return (
                <li
                  key={expense.id}
                  className="border-border bg-card flex min-h-14 items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 shadow-2xs"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-lg"
                      aria-hidden="true"
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-foreground truncate text-sm font-medium">
                        {expense.note?.trim() || categoryLabel(expense.category)}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {categoryLabel(expense.category)}
                        {' · '}
                        {formatDate(locale, expense.date)}
                      </p>
                    </div>
                  </div>
                  <p className="text-foreground shrink-0 text-sm font-semibold tabular-nums">
                    {formatAmount(expense.amount)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
