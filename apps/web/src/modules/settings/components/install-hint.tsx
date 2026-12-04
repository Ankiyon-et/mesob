'use client';

import { Button, FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useInstallHint } from '../lib/use-install-hint';

export function InstallHint() {
  const t = useTranslations('settings');
  const install = useInstallHint();

  if (install.isStandalone) return null;

  const description = install.canPrompt
    ? t('install.description')
    : install.isIos
      ? t('install.ios')
      : t('install.unavailable');

  return (
    <FoundationCard title={t('install.title')}>
      <p className="text-muted-foreground text-sm leading-6">{description}</p>
      {install.canPrompt ? (
        <Button className="mt-4" onClick={() => void install.promptInstall()}>
          {t('install.button')}
        </Button>
      ) : null}
    </FoundationCard>
  );
}
