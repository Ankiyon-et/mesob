import { expect, test } from '@playwright/test';
import { REAL_PIN, setupAndUnlock, unlockWithPin } from './helpers';

test('quick exit leaves the app and back does not restore the vault', async ({ page, context }) => {
  test.setTimeout(120_000);
  // intercept the external navigation target so the test is hermetic
  await context.route('https://www.google.com/**', (route) => route.abort());
  await setupAndUnlock(page);
  await page.getByRole('button', { name: 'Exit', exact: true }).first().click();
  await page.waitForURL(/google\.com/, { timeout: 10_000 }).catch(() => undefined);
  expect(page.url()).not.toContain('127.0.0.1');
  // going back must not reveal the vault — replace() removed the vault page from history
  await page.goBack().catch(() => undefined);
  await expect(page.getByText(/your private space/i)).toHaveCount(0);
});

test('language switch while editing preserves the draft', async ({ page }) => {
  test.setTimeout(180_000);
  await setupAndUnlock(page);
  await page
    .getByRole('button', { name: /new entry/i })
    .first()
    .click();
  await page.getByLabel(/title/i).first().fill('Draft preserved');
  // switch to Amharic — instant, no reload, no state loss
  await page
    .getByRole('button', { name: /አማርኛ|Amharic/i })
    .first()
    .click();
  await expect(page.getByLabel(/title|ርዕስ/i).first()).toHaveValue('Draft preserved', {
    timeout: 10_000,
  });
});

test('assistant answers offline when the AI service is down', async ({ page }) => {
  test.setTimeout(180_000);
  await setupAndUnlock(page);
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  // choose offline-only if the disclosure appears
  const offlineChoice = page.getByRole('button', { name: /keep everything on this device/i });
  await page
    .getByRole('button', { name: /legal help/i })
    .first()
    .click();
  if (await offlineChoice.isVisible().catch(() => false)) {
    await offlineChoice.click();
  }
  // fallback answer with mandatory disclaimer, even with no AI backend
  await expect(page.getByText(/verified support resources/i).first()).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText(/EWLA|legal advice/i).first()).toBeVisible({ timeout: 15_000 });
});

test('offline reload renders the disguise', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await expect(page.getByText('Birr Notes').first()).toBeVisible();
  // wait for the service worker to control the page (production builds only)
  const controlled = await page
    .waitForFunction(() => Boolean(navigator.serviceWorker?.controller), { timeout: 15_000 })
    .then(() => true)
    .catch(() => false);
  test.skip(!controlled, 'service worker disabled outside production builds');
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('Birr Notes').first()).toBeVisible({ timeout: 15_000 });
  const response = await page.evaluate(async () => {
    const res = await fetch('/data/resources.json');
    return res.ok;
  });
  expect(response).toBe(true);
});

test('vault round trip survives real pin after wrong-pin attempts', async ({ page }) => {
  test.setTimeout(240_000);
  await setupAndUnlock(page);
  await page.goto('/');
  // a wrong attempt first (also exercises the progressive delay path once)
  await unlockWithPin(page, '000000');
  await expect(page.getByText('Birr Notes').first()).toBeVisible({ timeout: 15_000 });
  await unlockWithPin(page, REAL_PIN);
  await expect(page.getByText(/your private space/i).first()).toBeVisible({ timeout: 30_000 });
});
