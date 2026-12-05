'use client';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Download,
} from '@bruh/ui';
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
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{t('install.title')}</CardTitle>
        <CardDescription className="leading-6">{description}</CardDescription>
      </CardHeader>
      {install.canPrompt ? (
        <CardContent>
          <Button className="w-full" onClick={() => void install.promptInstall()}>
            <Download aria-hidden className="size-4" />
            {t('install.button')}
          </Button>
        </CardContent>
      ) : null}
    </Card>
  );
}
