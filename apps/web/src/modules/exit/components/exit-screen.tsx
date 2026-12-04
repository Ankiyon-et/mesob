'use client';

import { FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function ExitScreen() {
  const t = useTranslations('exit');

  return (
    <FoundationCard title={t('placeholder.title')}>
      <p>{t('placeholder.description')}</p>
    </FoundationCard>
  );
}
