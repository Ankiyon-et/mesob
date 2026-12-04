'use client';

import { Button, FoundationCard, LanguageSwitcher, ThemeToggle } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { InstallHint } from '../../settings';

export function DisguiseSettingsScreen({
  onBack,
  onAbout,
}: Readonly<{ onBack: () => void; onAbout: () => void }>) {
  const t = useTranslations('disguise');
  const ts = useTranslations('settings');
  const tCommon = useTranslations('common');

  return (
    <main className="bg-background min-h-screen px-4 py-6">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <h1 className="text-foreground text-xl font-semibold">{t('settings.title')}</h1>

        <FoundationCard title={ts('language')}>
          <div className="mt-2">
            <LanguageSwitcher />
          </div>
        </FoundationCard>

        <FoundationCard title={ts('theme')}>
          <div className="mt-2">
            <ThemeToggle />
          </div>
        </FoundationCard>

        <InstallHint />

        <Button variant="secondary" className="min-h-12" onClick={onAbout}>
          {t('about.title')}
        </Button>
        <Button variant="ghost" className="min-h-12" onClick={onBack}>
          {tCommon('actions.back')}
        </Button>
      </div>
    </main>
  );
}
