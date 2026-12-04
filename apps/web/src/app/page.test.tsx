import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LocaleProvider } from '../i18n/LocaleProvider';
import Home from './page';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('home page', () => {
  it('renders the localized disguise shell', () => {
    render(
      <LocaleProvider initialLocale="en" hasServerPreference>
        <Home />
      </LocaleProvider>,
    );

    expect(screen.getByText('Birr Notes')).toBeTruthy();
    expect(screen.getByText('Recent expenses')).toBeTruthy();
    expect(screen.getByText('No expenses yet.')).toBeTruthy();
  });
});
