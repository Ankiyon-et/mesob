'use client';

import { Button, cn, PinPad } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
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

export function AddExpenseScreen({ onDone }: Readonly<{ onDone: () => void }>) {
  const t = useTranslations('disguise');
  const tCommon = useTranslations('common');
  const tCat = useTranslations('disguise.categories');
  const [digits, setDigits] = useState('');
  const [category, setCategory] = useState<(typeof EXPENSE_CATEGORIES)[number]>('food');
  const [note, setNote] = useState('');

  const amount = digits ? Number.parseInt(digits, 10) : 0;

  const save = () => {
    if (amount <= 0) {
      onDone();
      return;
    }
    void addExpense({ amount, category, note: note.trim() || undefined }).then(onDone);
  };

  const triggerHandlers = useSecretTrigger(() => digits, save);

  return (
    <main className="bg-background min-h-screen px-4 py-6">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <h1 className="text-foreground text-xl font-semibold">{t('expense.add')}</h1>

        <p
          className="text-foreground text-center text-4xl font-semibold tabular-nums"
          aria-live="polite"
        >
          {digits || '0'}
        </p>

        <PinPad
          haptic
          onDigit={(digit) => setDigits((current) => (current + digit).slice(0, 9))}
          onBackspace={() => setDigits((current) => current.slice(0, -1))}
          onClear={() => setDigits('')}
          clearLabel={tCommon('actions.back')}
        />

        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('expense.category')}>
          {EXPENSE_CATEGORIES.map((item) => (
            <Button
              key={item}
              type="button"
              variant={category === item ? 'default' : 'secondary'}
              className={cn('min-h-12')}
              onClick={() => setCategory(item)}
            >
              {tCat(item)}
            </Button>
          ))}
        </div>

        <input
          className="border-border bg-background text-foreground min-h-12 rounded-md border px-3"
          placeholder={t('expense.note')}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={80}
        />

        <Button className="min-h-14 w-full text-lg" {...triggerHandlers}>
          {tCommon('actions.save')}
        </Button>
      </div>
    </main>
  );
}
