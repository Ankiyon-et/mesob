'use client';

import { AlertTriangle, Button, FileText, Plus } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/shared/app-state/store';
import { listEntries, verifyIntegrity } from '../lib/repo';

export function VaultHomeScreen() {
  const t = useTranslations('vault');
  const goTo = useAppStore((state) => state.goTo);
  const mode = useAppStore((state) => state.mode);
  const [count, setCount] = useState<number | null>(null);
  const [integrity, setIntegrity] = useState<boolean | null>(null);

  useEffect(() => {
    void listEntries()
      .then((entries) => setCount(entries.length))
      .catch(() => setCount(0));
    void verifyIntegrity()
      .then((result) => setIntegrity(result.chainOk && result.payloadsOk))
      .catch(() => setIntegrity(null));
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-foreground text-xl font-semibold">{t('home.welcome')}</h1>

      {mode === 'decoy' ? null : (
        <Button
          variant="destructive"
          className="min-h-14 w-full text-lg"
          onClick={() => goTo('triage', { danger: true })}
        >
          <AlertTriangle aria-hidden className="size-5" />
          {t('home.dangerNow')}
        </Button>
      )}

      <div className="border-border flex flex-col gap-3 rounded-lg border p-4">
        <p className="text-foreground text-sm">
          {count !== null ? t('home.entriesSummary', { count }) : null}
        </p>
        {integrity !== null ? (
          <p className={integrity ? 'text-success text-sm' : 'text-destructive text-sm'}>
            {integrity ? t('home.integrityOk') : t('home.integrityFailed')}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" className="min-h-12" onClick={() => goTo('editor')}>
            <Plus aria-hidden className="size-5" />
            {t('home.newEntry')}
          </Button>
          <Button variant="secondary" className="min-h-12" onClick={() => goTo('entries')}>
            <FileText aria-hidden className="size-5" />
            {t('home.viewEntries')}
          </Button>
        </div>
      </div>
    </div>
  );
}
