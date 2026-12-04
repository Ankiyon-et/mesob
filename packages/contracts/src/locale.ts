import { z } from 'zod';

export const LOCALES = ['en', 'am', 'om'] as const;
export type Locale = (typeof LOCALES)[number];

export const LocalizedString = z.object({
  en: z.string().min(1),
  am: z.string().min(1),
  om: z.string().min(1),
  ti: z.string().optional(),
});
export type LocalizedString = z.infer<typeof LocalizedString>;
