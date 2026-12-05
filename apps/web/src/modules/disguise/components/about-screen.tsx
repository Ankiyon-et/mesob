'use client';

import { Card, CardContent, PageHeader, Wallet } from '@bruh/ui';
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
    <main className="bg-background min-h-screen px-4 py-5">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <PageHeader title={t('about.title')} backLabel={tCommon('actions.back')} onBack={onBack} />
        <Card>
          <CardContent className="flex flex-col gap-3 pt-6">
            <button
              type="button"
              className="text-foreground flex w-full cursor-default items-center gap-3 text-left text-2xl font-semibold select-none"
              onClick={registerHiddenTap}
            >
              <span
                className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl"
                aria-hidden="true"
              >
                <Wallet className="size-5" aria-hidden />
              </span>
              <span>{t('title')}</span>
            </button>
            <p className="text-muted-foreground text-sm leading-6">{t('about.description')}</p>
            <p className="text-muted-foreground text-xs">
              {t('about.version', { version: '1.0.0' })}
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
