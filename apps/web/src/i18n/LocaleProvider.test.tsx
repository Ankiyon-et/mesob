import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useTranslations } from 'next-intl';
import { afterEach, describe, expect, it } from 'vitest';
import { LanguageSwitcher } from '../shared/components/language-switcher';
import { LocaleProvider } from './LocaleProvider';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.lang = '';
  document.cookie = 'NEXT_LOCALE=; path=/; max-age=0';
});

function TranslatedProbe() {
  const t = useTranslations('disguise');
  return <p>{t('home.title')}</p>;
}

describe('LocaleProvider', () => {
  it('switches locale instantly without navigation and persists neutral storage keys', () => {
    const initialUrl = window.location.href;
    render(
      <LocaleProvider initialLocale="en" hasServerPreference>
        <TranslatedProbe />
        <LanguageSwitcher />
      </LocaleProvider>,
    );

    expect(screen.getByText('Birr Notes foundation')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'አማርኛ' }));

    expect(screen.getByText('የBirr Notes መሰረት')).toBeTruthy();
    expect(window.location.href).toBe(initialUrl);
    expect(window.localStorage.getItem('bn-lang')).toBe('am');
    expect(document.documentElement.lang).toBe('am');
    expect(document.cookie).toContain('NEXT_LOCALE=am');
  });

  it('uses navigator.languages on first run when no preference is stored', async () => {
    const originalLanguages = window.navigator.languages;
    Object.defineProperty(window.navigator, 'languages', {
      configurable: true,
      value: ['om-ET', 'en-US'],
    });

    render(
      <LocaleProvider initialLocale="en">
        <TranslatedProbe />
      </LocaleProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Bu'uura Birr Notes")).toBeTruthy();
      expect(document.documentElement.lang).toBe('om');
    });

    Object.defineProperty(window.navigator, 'languages', {
      configurable: true,
      value: originalLanguages,
    });
  });

  it('prefers a stored locale over the initial server fallback', async () => {
    window.localStorage.setItem('bn-lang', 'om');

    render(
      <LocaleProvider initialLocale="am">
        <TranslatedProbe />
      </LocaleProvider>,
    );

    await waitFor(() => expect(screen.getByText("Bu'uura Birr Notes")).toBeTruthy());
    expect(document.documentElement.lang).toBe('om');
  });
});
