'use client';

import { FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function EditorScreen() {
  const t = useTranslations('vault');

  return (
    <FoundationCard title={t('editor.title')}>
      <p>{t('placeholder.description')}</p>
    </FoundationCard>
  );
}
