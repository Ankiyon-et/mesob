'use client';

import {
  Bus,
  Button,
  Card,
  CardContent,
  cn,
  Coffee,
  Input,
  Label,
  PageHeader,
  PinPad,
  ShoppingBag,
  Smartphone,
  Tag,
  Utensils,
} from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState, type ComponentType } from 'react';
import { useSecretTrigger } from '../hooks/use-secret-trigger';
import { addExpense } from '../lib/expenses';

export const EXPENSE_CATEGORIES = [
  'food',
  'transport',
  'coffee',
  'phone',
  'market',
  'other',
] as const;

const CATEGORY_ICONS: Record<
  (typeof EXPENSE_CATEGORIES)[number],
  ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  food: Utensils,
  transport: Bus,
  coffee: Coffee,
  phone: Smartphone,
  market: ShoppingBag,
  other: Tag,
};

export function AddExpenseScreen({ onDone }: Readonly<{ onDone: () => void }>) {
  const t = useTranslations('disguise');
  const tCommon = useTranslations('common');
  const tCat = useTranslations('disguise.categories');
  const locale = useLocale();
  const [digits, setDigits] = useState('');
  const [category, setCategory] = useState<(typeof EXPENSE_CATEGORIES)[number]>('food');
  const [note, setNote] = useState('');

  const amount = digits ? Number.parseInt(digits, 10) : 0;

  const formattedAmount = useMemo(() => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'ETB',
      maximumFractionDigits: 0,
    }).format(amount);
  }, [locale, amount]);

  const save = () => {
    if (amount <= 0) {
      onDone();
      return;
    }
    void addExpense({ amount, category, note: note.trim() || undefined }).then(onDone);
  };

  const triggerHandlers = useSecretTrigger(() => digits, save);

  return (
    <main className="bg-background min-h-screen px-4 py-5 sm:px-6 md:py-8">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 md:max-w-3xl md:gap-6">
        <PageHeader title={t('expense.add')} backLabel={tCommon('actions.back')} onBack={onDone} />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start md:gap-6">
          <div className="flex flex-col gap-5">
            <Card>
              <CardContent className="flex flex-col items-center gap-1 py-5">
                <span className="text-muted-foreground text-xs font-medium uppercase">
                  {t('expense.amount')}
                </span>
                <p
                  className="text-foreground text-center text-4xl font-bold tracking-tight tabular-nums"
                  aria-live="polite"
                >
                  {formattedAmount}
                </p>
              </CardContent>
            </Card>

            <div className="flex justify-center">
              <PinPad
                haptic
                onDigit={(digit) => setDigits((current) => (current + digit).slice(0, 9))}
                onBackspace={() => setDigits((current) => current.slice(0, -1))}
                onClear={() => setDigits('')}
                clearLabel={tCommon('actions.back')}
              />
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-foreground text-sm font-medium">{t('expense.category')}</span>
              <div
                className="flex flex-wrap gap-2"
                role="radiogroup"
                aria-label={t('expense.category')}
              >
                {EXPENSE_CATEGORIES.map((item) => {
                  const Icon = CATEGORY_ICONS[item];
                  return (
                    <Button
                      key={item}
                      type="button"
                      size="md"
                      variant={category === item ? 'default' : 'secondary'}
                      className={cn('min-h-12')}
                      onClick={() => setCategory(item)}
                    >
                      <Icon aria-hidden className="size-4" />
                      {tCat(item)}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="expense-note">{t('expense.note')}</Label>
              <Input
                id="expense-note"
                placeholder={t('expense.note')}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={80}
              />
            </div>

            <Button className="min-h-13 w-full text-base font-semibold" {...triggerHandlers}>
              {tCommon('actions.save')}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
