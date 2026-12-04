import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { getLocale } from 'next-intl/server';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from '@bruh/i18n';
import { Toaster } from '@bruh/ui';
import { LocaleProvider } from '../i18n/LocaleProvider';
import { ThemeProvider } from '../shared/providers/theme-provider';
import './globals.css';

const notoSans = localFont({
  src: './fonts/noto-sans-latin.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-latin',
});

const notoSansEthiopic = localFont({
  src: './fonts/noto-sans-ethiopic.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-ethiopic',
});

export const metadata: Metadata = {
  title: 'Birr Notes',
  description: 'Simple daily expense notes',
  applicationName: 'Birr Notes',
  robots: {
    index: false,
  },
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfaf4' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1216' },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const requestedLocale = await getLocale();
  const locale = isLocale(requestedLocale) ? requestedLocale : DEFAULT_LOCALE;
  const cookieStore = await cookies();
  const hasServerPreference = isLocale(cookieStore.get(LOCALE_COOKIE)?.value);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${notoSans.variable} ${notoSansEthiopic.variable}`}
    >
      <body>
        <LocaleProvider initialLocale={locale} hasServerPreference={hasServerPreference}>
          <ThemeProvider>
            {children}
            <Toaster />
          </ThemeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
