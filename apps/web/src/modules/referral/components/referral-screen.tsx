'use client';

import { FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function ReferralScreen() {
  const t = useTranslations('vault');

  return (
    <FoundationCard title={t('title')}>
      <p>{t('placeholder.description')}</p>
    </FoundationCard>
  );
}
