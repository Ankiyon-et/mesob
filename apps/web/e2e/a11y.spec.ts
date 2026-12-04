import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { setupAndUnlock } from './helpers';

test('disguise home has no serious accessibility violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Birr Notes').first()).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(serious).toEqual([]);
});

test('vault home, triage and assistant have no serious accessibility violations', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await setupAndUnlock(page);
  const vaultResults = await new AxeBuilder({ page }).analyze();
  const vaultSerious = vaultResults.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(vaultSerious).toEqual([]);

  await page.getByRole('button', { name: 'Support', exact: true }).click();
  await expect(page.getByText(/are you safe right now/i)).toBeVisible({ timeout: 10_000 });
  const triageResults = await new AxeBuilder({ page }).analyze();
  const triageSerious = triageResults.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(triageSerious).toEqual([]);

  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await page.waitForTimeout(1_000);
  const assistantResults = await new AxeBuilder({ page }).analyze();
  const assistantSerious = assistantResults.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(assistantSerious).toEqual([]);
});
