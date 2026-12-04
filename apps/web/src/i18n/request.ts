import { DEFAULT_LOCALE, getShellMessages, isLocale, LOCALE_COOKIE } from '@bruh/i18n';
import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ locale: requestedLocale }) => {
  let locale: unknown = requestedLocale;

  if (!isLocale(locale)) {
    const cookieStore = await cookies();
    locale = cookieStore.get(LOCALE_COOKIE)?.value;
  }

  const resolvedLocale = isLocale(locale) ? locale : DEFAULT_LOCALE;

  return {
    locale: resolvedLocale,
    messages: getShellMessages(resolvedLocale),
  };
});
