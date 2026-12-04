'use client';

import { FoundationCard, LanguageSwitcher, ThemeToggle } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { InstallHint } from './install-hint';

export function SettingsScreen() {
  const t = useTranslations('settings');

  return (
    <div className="flex flex-col gap-4">
      <FoundationCard title={t('language')}>
        <LanguageSwitcher />
      </FoundationCard>
      <FoundationCard title={t('theme')}>
        <ThemeToggle />
      </FoundationCard>
      <InstallHint />
    </div>
  );
}
