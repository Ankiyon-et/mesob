'use client';

import { EmptyState, FileText } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function EntriesScreen() {
  const t = useTranslations('vault');

  return <EmptyState icon={<FileText aria-hidden />} title={t('entries.empty')} />;
}
