'use client';

import {
  DEFAULT_LOCALE,
  getShellMessages,
  isLocale,
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  type Locale,
} from '@bruh/i18n';
import { NextIntlClientProvider } from 'next-intl';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';

type LocalePreferenceContextValue = Readonly<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
}>;

const LocalePreferenceContext = createContext<LocalePreferenceContextValue | null>(null);

function detectNavigatorLocale(): Locale | null {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];

  for (const language of languages) {
    const baseLanguage = language.toLowerCase().split('-')[0];
    if (isLocale(baseLanguage)) return baseLanguage;
  }

  return null;
}

function persistLocale(locale: Locale) {
  window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; SameSite=Lax`;
}

export function LocaleProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
  hasServerPreference = false,
}: Readonly<{
  children: ReactNode;
  initialLocale?: Locale;
  hasServerPreference?: boolean;
}>) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const storedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    const detectedLocale = isLocale(storedLocale)
      ? storedLocale
      : hasServerPreference
        ? null
        : (detectNavigatorLocale() ?? DEFAULT_LOCALE);

    if (!detectedLocale) return;

    const timeout = window.setTimeout(() => {
      setLocaleState(detectedLocale);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [hasServerPreference]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<LocalePreferenceContextValue>(
    () => ({
      locale,
      setLocale(nextLocale) {
        setLocaleState(nextLocale);
        persistLocale(nextLocale);
      },
    }),
    [locale],
  );

  return (
    <LocalePreferenceContext.Provider value={value}>
      <NextIntlClientProvider
        locale={locale}
        messages={getShellMessages(locale)}
        timeZone="Africa/Addis_Ababa"
      >
        {children}
      </NextIntlClientProvider>
    </LocalePreferenceContext.Provider>
  );
}

export function useLocalePreference() {
  const context = useContext(LocalePreferenceContext);

  if (!context) {
    throw new Error('useLocalePreference must be used within LocaleProvider');
  }

  return context;
}
