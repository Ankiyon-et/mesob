'use client';

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChevronRight,
  LanguageSwitcher,
  PageHeader,
  ThemeToggle,
} from '@bruh/ui';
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
    <main className="bg-background min-h-screen px-4 py-5 sm:px-6 md:py-8">
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 md:max-w-2xl">
        <PageHeader
          title={t('settings.title')}
          backLabel={tCommon('actions.back')}
          onBack={onBack}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{ts('language')}</CardTitle>
            </CardHeader>
            <CardContent>
              <LanguageSwitcher />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{ts('theme')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ThemeToggle />
            </CardContent>
          </Card>
        </div>

        <InstallHint />

        <Button variant="outline" className="min-h-12 justify-between" onClick={onAbout}>
          <span>{t('about.title')}</span>
          <ChevronRight aria-hidden className="text-muted-foreground size-4" />
        </Button>
      </div>
    </main>
  );
}
