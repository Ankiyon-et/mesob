'use client';

import { FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function ExportScreen() {
  const t = useTranslations('export');

  return (
    <FoundationCard title={t('placeholder.title')}>
      <p>{t('placeholder.description')}</p>
    </FoundationCard>
  );
}
