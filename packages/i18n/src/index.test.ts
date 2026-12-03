import { describe, expect, it } from 'vitest';
import { locales, messages } from './index';

describe('@bruh/i18n', () => {
  it('defines the required foundation locales', () => {
    expect(locales).toEqual(['en', 'am', 'om']);
  });

  it('keeps common catalog keys aligned across locales', () => {
    const expectedKeys = Object.keys(messages.en.common).sort();

    for (const locale of locales) {
      expect(Object.keys(messages[locale].common).sort()).toEqual(expectedKeys);
    }
  });
});
