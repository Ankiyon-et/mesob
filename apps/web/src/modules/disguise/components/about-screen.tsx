'use client';

import { Button } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { hasVault } from '../../access';
import { useAppStore } from '@/shared/app-state/store';

/** Neutral about page. The hidden setup gesture (5 quick taps on the app name) lives here. */
export function AboutScreen({ onBack }: Readonly<{ onBack: () => void }>) {
  const t = useTranslations('disguise');
  const tCommon = useTranslations('common');
  const beginSetup = useAppStore((state) => state.beginSetup);
  const tapsRef = useRef<number[]>([]);

  const registerHiddenTap = () => {
    const now = Date.now();
    tapsRef.current = [...tapsRef.current.filter((time) => now - time < 2_000), now];
    if (tapsRef.current.length >= 5) {
      tapsRef.current = [];
      void hasVault().then((exists) => {
        if (!exists) beginSetup();
      });
    }
  };

  return (
    <main className="bg-background min-h-screen px-4 py-6">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <h1 className="text-foreground text-xl font-semibold">{t('about.title')}</h1>
        <div className="border-border rounded-lg border p-4">
          <button
            type="button"
            className="text-foreground w-full cursor-default text-left text-2xl font-semibold"
            onClick={registerHiddenTap}
          >
            {t('title')}
          </button>
          <p className="text-muted-foreground mt-2 text-sm leading-6">{t('about.description')}</p>
          <p className="text-muted-foreground mt-4 text-xs">
            {t('about.version', { version: '1.0.0' })}
          </p>
        </div>
        <Button variant="secondary" className="min-h-12" onClick={onBack}>
          {tCommon('actions.back')}
        </Button>
      </div>
    </main>
  );
}
