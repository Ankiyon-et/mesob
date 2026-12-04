'use client';

import { ThemeToggle as BaseThemeToggle } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function ThemeToggle({ className }: Readonly<{ className?: string }>) {
  const t = useTranslations('common.theme');

  return (
    <BaseThemeToggle
      labels={{ light: t('light'), dark: t('dark'), system: t('system') }}
      className={className}
    />
  );
}
