'use client';

import { getPrivateMessages } from '@bruh/i18n/private';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { useLocalePreference } from '@/i18n/LocaleProvider';

export function PrivateMessagesProvider({ children }: Readonly<{ children: ReactNode }>) {
  const { locale } = useLocalePreference();

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={getPrivateMessages(locale)}
      timeZone="Africa/Addis_Ababa"
    >
      {children}
    </NextIntlClientProvider>
  );
}
