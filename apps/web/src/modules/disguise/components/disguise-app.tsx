'use client';

import { Button, EmptyState, FoundationCard, LanguageSwitcher, Plus, ThemeToggle } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { InstallHint } from '../../settings';
import { useAppStore } from '@/shared/app-state/store';

export function DisguiseApp() {
  const t = useTranslations('disguise');
  const beginSetup = useAppStore((state) => state.beginSetup);
  const tapsRef = useRef<number[]>([]);

  const registerHiddenTap = () => {
    const now = Date.now();
    tapsRef.current = [...tapsRef.current.filter((time) => now - time < 2_000), now];
    if (tapsRef.current.length >= 5) {
      tapsRef.current = [];
      beginSetup();
    }
  };

  return (
    <main className="bg-background min-h-screen px-4 py-6">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <header className="flex items-center justify-between gap-3">
          <button
            type="button"
            className="text-foreground min-h-12 rounded-md px-2 text-left text-2xl font-semibold tracking-tight"
            onClick={registerHiddenTap}
          >
            {t('title')}
          </button>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <FoundationCard title={t('summary.today')}>
          <p className="text-foreground text-3xl font-semibold">{'0.00'}</p>
        </FoundationCard>
        <FoundationCard title={t('summary.month')}>
          <p className="text-foreground text-3xl font-semibold">{'0.00'}</p>
        </FoundationCard>

        <section aria-labelledby="recent-expenses" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="recent-expenses" className="text-foreground text-lg font-semibold">
              {t('recent.title')}
            </h2>
            <Button size="icon" aria-label={t('addEntry')}>
              <Plus aria-hidden />
            </Button>
          </div>
          <EmptyState title={t('recent.empty')} />
        </section>

        <section aria-labelledby="disguise-settings" className="flex flex-col gap-3">
          <h2 id="disguise-settings" className="text-foreground text-lg font-semibold">
            {t('settings.title')}
          </h2>
          <InstallHint />
        </section>
      </div>
    </main>
  );
}
