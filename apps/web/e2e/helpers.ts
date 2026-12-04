import { expect, type Page } from '@playwright/test';

export const REAL_PIN = '847293';
export const DURESS_PIN = '112233';

/** Types digits on the PinPad using exact-match digit buttons. */
export async function typeDigits(page: Page, digits: string) {
  for (const digit of digits) {
    await page.getByRole('button', { name: digit, exact: true }).first().click();
  }
}

/** Navigates the disguise to the hidden about screen and triggers setup with 5 quick taps. */
export async function triggerHiddenSetup(page: Page) {
  await page
    .getByRole('button', { name: /settings/i })
    .first()
    .click();
  await page.getByRole('button', { name: /about/i }).first().click();
  const title = page.getByRole('button', { name: 'Birr Notes', exact: true });
  for (let i = 0; i < 5; i += 1) {
    await title.click();
  }
}

/** Completes the full PIN setup wizard. PBKDF2 derivation is slow — generous timeouts. */
export async function completePinSetup(page: Page, realPin = REAL_PIN, duressPin = DURESS_PIN) {
  await expect(page.getByText(/set up your private space/i)).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  // real pin
  await typeDigits(page, realPin);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  // confirm real
  await typeDigits(page, realPin);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  // duress pin
  await typeDigits(page, duressPin);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  // confirm duress
  await typeDigits(page, duressPin);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  // warning → finish (runs both PBKDF2 derivations — slow)
  await page.getByRole('button', { name: /finish setup/i }).click();
  // NOTE: the warning step text also contains "your private space" — wait for a vault-only
  // element so the async createVault writes have committed before the test continues.
  await expect(page.getByRole('button', { name: /new entry/i }).first()).toBeVisible({
    timeout: 30_000,
  });
}

/** From the disguise home: add expense, type PIN, long-press Save for the unlock gesture. */
export async function unlockWithPin(page: Page, pin: string) {
  await page
    .getByRole('button', { name: /add expense/i })
    .first()
    .click();
  await typeDigits(page, pin);
  const save = page.getByRole('button', { name: 'Save', exact: true });
  // long-press: hold the pointer down past the 1s trigger threshold
  await save.click({ delay: 1_400, timeout: 10_000 });
}

/** Full path: fresh install → setup → lock → unlock with the real PIN. */
export async function setupAndUnlock(page: Page) {
  await page.goto('/');
  await triggerHiddenSetup(page);
  await completePinSetup(page);
}
