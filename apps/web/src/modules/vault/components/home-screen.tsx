'use client';

import { EmptyState, FileText } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function VaultHomeScreen() {
  const t = useTranslations('vault');

  return (
    <EmptyState
      icon={<FileText aria-hidden />}
      title={t('home.emptyTitle')}
      description={t('home.emptyDescription')}
    />
  );
}
