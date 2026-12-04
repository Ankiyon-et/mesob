import { expect, test } from '@playwright/test';
import { DURESS_PIN, REAL_PIN, setupAndUnlock, unlockWithPin } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('disguise loads with no sensitive words visible', async ({ page }) => {
  await expect(page.getByText('Birr Notes').first()).toBeVisible();
  // word list to be extended by the localisation reviewer
  await expect(page.getByText(/violence|abuse|assault|survivor|ጥቃት|jeequmsa/i)).toHaveCount(0);
  await expect(page).toHaveTitle(/birr notes/i);
});

test('wrong PIN becomes a normal expense', async ({ page }) => {
  await setupAndUnlock(page);
  // lock by reloading (visibility/lock reset)
  await page.goto('/');
  await unlockWithPin(page, '999999');
  // wrong digits save an expense instead of unlocking — no error, no vault
  await expect(page.getByText(/your private space/i)).toHaveCount(0);
  await expect(page.getByText('Birr Notes').first()).toBeVisible({ timeout: 15_000 });
});

test('duress PIN shows decoy and destroys real access', async ({ page }) => {
  test.setTimeout(180_000);
  await setupAndUnlock(page);
  await page.goto('/');
  await unlockWithPin(page, DURESS_PIN);
  // decoy vault opens — visually indistinguishable from a real unlock
  await expect(page.getByText(/your private space/i).first()).toBeVisible({ timeout: 30_000 });
  // afterwards the real PIN no longer unlocks: it falls through to a plain expense save
  await page.goto('/');
  await unlockWithPin(page, REAL_PIN);
  await expect(page.getByText(/your private space/i)).toHaveCount(0);
  await expect(page.getByText('Birr Notes').first()).toBeVisible({ timeout: 15_000 });
});

test('full vault round trip: entry survives lock and re-unlock', async ({ page }) => {
  test.setTimeout(180_000);
  await setupAndUnlock(page);
  await page
    .getByRole('button', { name: /new entry/i })
    .first()
    .click();
  await page.getByLabel(/title/i).first().fill('Round trip test entry');
  await page.getByRole('button', { name: /save entry/i }).click();
  await expect(page.getByText('Round trip test entry')).toBeVisible({ timeout: 15_000 });
  // lock happens on navigation/reload; unlock again
  await page.goto('/');
  await unlockWithPin(page, REAL_PIN);
  await expect(page.getByText(/your private space/i).first()).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Entries', exact: true }).click();
  await expect(page.getByText('Round trip test entry')).toBeVisible({ timeout: 15_000 });
});
