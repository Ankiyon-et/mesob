'use client';

import { FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function AlliesScreen() {
  const t = useTranslations('allies');

  return (
    <FoundationCard title={t('placeholder.title')}>
      <p>{t('placeholder.description')}</p>
    </FoundationCard>
  );
}
