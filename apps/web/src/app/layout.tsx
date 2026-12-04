import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Toaster } from '@bruh/ui';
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

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${notoSans.variable} ${notoSansEthiopic.variable}`}
    >
      <body>
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
