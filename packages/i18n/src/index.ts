import type {} from 'next-intl';
import enCommon from '../messages/en/common.json';
import enDisguise from '../messages/en/disguise.json';
import enSettings from '../messages/en/settings.json';
import amCommon from '../messages/am/common.json';
import amDisguise from '../messages/am/disguise.json';
import amSettings from '../messages/am/settings.json';
import omCommon from '../messages/om/common.json';
import omDisguise from '../messages/om/disguise.json';
import omSettings from '../messages/om/settings.json';

export const LOCALES = ['en', 'am', 'om'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'am';
export const LOCALE_STORAGE_KEY = 'bn-lang';
export const LOCALE_COOKIE = 'NEXT_LOCALE';
export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  am: 'አማርኛ',
  om: 'Afaan Oromoo',
};

export type Messages = (typeof import('./private-messages'))['privateMessages']['en'];
export type ShellMessages = Pick<Messages, 'common' | 'disguise' | 'settings'>;

const shellMessages = {
  en: {
    common: enCommon,
    disguise: enDisguise,
    settings: enSettings,
  },
  am: {
    common: amCommon,
    disguise: amDisguise,
    settings: amSettings,
  },
  om: {
    common: omCommon,
    disguise: omDisguise,
    settings: omSettings,
  },
} as const satisfies Record<Locale, ShellMessages>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export function getShellMessages(locale: Locale): ShellMessages {
  return shellMessages[locale];
}

declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
