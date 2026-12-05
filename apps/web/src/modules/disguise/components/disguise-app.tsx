'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LanguageSwitcher } from '@/shared/components/language-switcher';
import { ThemeToggle } from '@/shared/components/theme-toggle';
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
    <main className="bg-background min-h-screen px-4 py-6 pb-28">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <header className="flex items-center justify-between gap-3">
          <p className="text-foreground px-2 text-2xl font-semibold tracking-tight">{t('title')}</p>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>
        <DisguiseHomeScreen
          expenses={expenses}
          todayTotal={todayTotal}
          monthTotal={monthTotal}
          formatAmount={formatAmount}
          onAdd={() => setScreen('add')}
          onSettings={() => setScreen('settings')}
        />
      </div>
    </main>
  );
}
