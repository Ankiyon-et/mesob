'use client';

import { LOCALE_LABELS, LOCALES } from '@bruh/i18n';
import { LanguageSwitcher as BaseLanguageSwitcher } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useLocalePreference } from '../../i18n/LocaleProvider';

export function LanguageSwitcher({ compact = false }: Readonly<{ compact?: boolean }>) {
  const { locale, setLocale } = useLocalePreference();
  const t = useTranslations('settings.page');

  return (
    <BaseLanguageSwitcher
      currentLocale={locale}
      locales={LOCALES}
      labels={LOCALE_LABELS}
      onLocaleChange={setLocale}
      ariaLabel={t('languageLabel')}
      compact={compact}
    />
  );
}
