import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, getShellMessages, isLocale, LOCALE_LABELS, LOCALES } from './index';
import { privateMessages as messages } from './private-messages';

function leafKeys(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') return [prefix];
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [];

  return Object.entries(value).flatMap(([key, child]) =>
    leafKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

function placeholders(message: string) {
  const found = new Set<string>();
  const pattern = /\{\s*([A-Za-z][\w]*)\s*(?:,|\})/g;

  for (const match of message.matchAll(pattern)) {
    if (match[1]) found.add(match[1]);
  }

  return [...found].sort();
}

describe('@bruh/i18n', () => {
  it('defines the required foundation locales and default locale', () => {
    expect(LOCALES).toEqual(['en', 'am', 'om']);
    expect(DEFAULT_LOCALE).toBe('am');
    expect(isLocale('en')).toBe(true);
    expect(isLocale('fr')).toBe(false);
  });

  it('uses native locale labels', () => {
    expect(LOCALE_LABELS).toEqual({
      en: 'English',
      am: 'አማርኛ',
      om: 'Afaan Oromoo',
    });
  });

  it('exports all foundation namespaces for every locale', () => {
    const namespaces = Object.keys(messages.en).sort();

    expect(namespaces).toEqual(
      [
        'common',
        'disguise',
        'access',
        'exit',
        'vault',
        'export',
        'triage',
        'allies',
        'safetyPlan',
        'assistant',
        'settings',
        'partner',
        'referral',
      ].sort(),
    );

    for (const locale of LOCALES) {
      expect(Object.keys(messages[locale]).sort()).toEqual(namespaces);
    }
  });

  it('keeps leaf keys aligned across all locale catalogs', () => {
    for (const namespace of Object.keys(messages.en) as Array<keyof typeof messages.en>) {
      const expectedKeys = leafKeys(messages.en[namespace]).sort();

      for (const locale of LOCALES) {
        expect(leafKeys(messages[locale][namespace]).sort()).toEqual(expectedKeys);
      }
    }
  });

  it('keeps ICU placeholders aligned across all locale catalogs', () => {
    for (const namespace of Object.keys(messages.en) as Array<keyof typeof messages.en>) {
      const referenceNamespace = messages.en[namespace] as Record<string, unknown>;

      for (const key of leafKeys(referenceNamespace)) {
        const referenceValue = key
          .split('.')
          .reduce<unknown>(
            (value, part) =>
              typeof value === 'object' && value !== null
                ? (value as Record<string, unknown>)[part]
                : undefined,
            referenceNamespace,
          );

        if (typeof referenceValue !== 'string') continue;
        const expectedPlaceholders = placeholders(referenceValue);

        for (const locale of LOCALES) {
          const localizedNamespace = messages[locale][namespace] as Record<string, unknown>;
          const localizedValue = key
            .split('.')
            .reduce<unknown>(
              (value, part) =>
                typeof value === 'object' && value !== null
                  ? (value as Record<string, unknown>)[part]
                  : undefined,
              localizedNamespace,
            );

          expect(typeof localizedValue).toBe('string');
          if (typeof localizedValue === 'string') {
            expect(placeholders(localizedValue)).toEqual(expectedPlaceholders);
          }
        }
      }
    }
  });

  it('returns only neutral shell catalogs for the initial locale', () => {
    expect(Object.keys(getShellMessages('am')).sort()).toEqual(['common', 'disguise', 'settings']);
    expect(getShellMessages(DEFAULT_LOCALE).common.app.name).toBe('Birr Notes');
  });
});
