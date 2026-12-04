'use client';

import { FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function SafetyPlanScreen() {
  const t = useTranslations('safetyPlan');

  return (
    <FoundationCard title={t('placeholder.title')}>
      <p>{t('placeholder.description')}</p>
    </FoundationCard>
  );
}
