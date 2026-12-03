import amCommon from '../messages/am/common.json';
import enCommon from '../messages/en/common.json';
import omCommon from '../messages/om/common.json';

export const locales = ['en', 'am', 'om'] as const;
export type Locale = (typeof locales)[number];

export const messages = {
  en: {
    common: enCommon,
  },
  am: {
    common: amCommon,
  },
  om: {
    common: omCommon,
  },
} as const;
