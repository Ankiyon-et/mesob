import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocaleProvider } from '../i18n/LocaleProvider';
import { resetAppStore } from '../shared/app-state/store';
import { db } from '../shared/storage/db';
import Home from './page';

beforeEach(async () => {
  resetAppStore();
  await db.delete();
  await db.open();
});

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

  it('opens PIN setup after 5 quick taps on Birr Notes in About when no vault exists', async () => {
    render(
      <LocaleProvider initialLocale="en" hasServerPreference>
        <Home />
      </LocaleProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'About' }));

    const aboutTitle = screen.getByRole('button', { name: 'Birr Notes' });
    for (let i = 0; i < 5; i += 1) {
      fireEvent.click(aboutTitle);
    }

    await waitFor(() => {
      expect(screen.getByText('Set up your private space')).toBeTruthy();
    });
  });
});
