'use client';

import { FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function TriageScreen() {
  const t = useTranslations('triage');

  return (
    <FoundationCard title={t('placeholder.title')}>
      <p>{t('placeholder.description')}</p>
    </FoundationCard>
  );
}
