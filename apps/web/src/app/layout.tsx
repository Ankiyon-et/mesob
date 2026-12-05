import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { getLocale } from 'next-intl/server';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from '@bruh/i18n';
import { Toaster } from '@bruh/ui';
import { SerwistProvider } from '@serwist/turbopack/react';
import { LocaleProvider } from '../i18n/LocaleProvider';
import { InstallPromptCapture } from '../shared/pwa/install-capture';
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
  appleWebApp: {
    title: 'Birr Notes',
    capable: true,
    statusBarStyle: 'default',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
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
      <body suppressHydrationWarning>
        <LocaleProvider initialLocale={locale} hasServerPreference={hasServerPreference}>
          <ThemeProvider>
            <SerwistProvider
              swUrl="/serwist/sw.js"
              disable={process.env.NODE_ENV === 'development'}
              cacheOnNavigation={false}
              reloadOnOnline={false}
            >
              <InstallPromptCapture />
              {children}
            </SerwistProvider>
            <Toaster />
          </ThemeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
