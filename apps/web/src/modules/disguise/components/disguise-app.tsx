'use client';

import { Wallet } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LanguageSwitcher } from '@/shared/components/language-switcher';
import { formatEthiopianDate } from '@/shared/lib/format-date';
import type { ExpenseRecord } from '@/shared/storage/db';
import { AboutScreen } from './about-screen';
import { AddExpenseScreen } from './add-expense-screen';
import { DisguiseHomeScreen } from './home-screen';
import { DisguiseSettingsScreen } from './disguise-settings-screen';
import {
  listRecentExpenses,
  sameDay,
  sameMonth,
  seedExpensesIfEmpty,
  sumExpenses,
} from '../lib/expenses';

type DisguiseScreen = 'home' | 'add' | 'settings' | 'about';

export function DisguiseApp() {
  const t = useTranslations('disguise');
  const locale = useLocale();
  const [screen, setScreen] = useState<DisguiseScreen>('home');
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);

  const refresh = useCallback(async () => {
    setExpenses(await listRecentExpenses());
  }, []);

  useEffect(() => {
    void seedExpensesIfEmpty()
      .then(refresh)
      .catch(() => setExpenses([]));
  }, [refresh]);

  const formatAmount = useMemo(() => {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    return (amount: number) => formatter.format(amount);
  }, [locale]);

  const now = new Date();
  const todayTotal = sumExpenses(expenses, (expense) => sameDay(expense.date, now));
  const monthTotal = sumExpenses(expenses, (expense) => sameMonth(expense.date, now));

  if (screen === 'add') {
    return (
      <AddExpenseScreen
        onDone={() => {
          setScreen('home');
          void refresh();
        }}
      />
    );
  }
  if (screen === 'settings') {
    return (
      <DisguiseSettingsScreen onBack={() => setScreen('home')} onAbout={() => setScreen('about')} />
    );
  }
  if (screen === 'about') {
    return <AboutScreen onBack={() => setScreen('settings')} />;
  }

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <header className="border-border bg-background/95 sticky top-0 z-20 border-b backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-4 py-3 sm:px-6 md:max-w-4xl md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div
              className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl"
              aria-hidden="true"
            >
              <Wallet className="size-5" />
            </div>
            <div>
              <h1 className="text-foreground text-xl font-semibold tracking-tight">{t('title')}</h1>
              <p className="text-muted-foreground text-xs">{formatEthiopianDate(now)}</p>
            </div>
          </div>
          <LanguageSwitcher compact />
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-5 pb-28 sm:px-6 md:max-w-4xl md:py-6 md:pb-10">
        <DisguiseHomeScreen
          expenses={expenses}
          todayTotal={todayTotal}
          monthTotal={monthTotal}
          formatAmount={formatAmount}
          onAdd={() => setScreen('add')}
          onSettings={() => setScreen('settings')}
        />
      </main>
    </div>
  );
}
