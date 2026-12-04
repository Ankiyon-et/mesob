'use client';

import { Card, CardContent } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '../../shared/components/language-switcher';
import { ThemeToggle } from '../../shared/components/theme-toggle';

export default function SettingsPage() {
  const t = useTranslations('settings.page');

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-6 py-12">
      <div className="flex w-full flex-col gap-6">
        <h1 className="text-foreground text-3xl font-semibold">{t('title')}</h1>
        <Card>
          <CardContent className="flex flex-col gap-6 pt-6">
            <div className="flex flex-col gap-3">
              <span className="text-foreground text-sm font-medium">{t('languageLabel')}</span>
              <LanguageSwitcher />
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-foreground text-sm font-medium">{t('themeLabel')}</span>
              <ThemeToggle />
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
