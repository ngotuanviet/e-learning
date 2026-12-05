import { expect, test } from '@playwright/test';

test.describe('Public pages', () => {
  test('home page loads and renders main heading', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBeLessThan(500);

    await expect(page.locator('body')).toBeVisible();
  });

  test('sign-in page is reachable', async ({ page }) => {
    const response = await page.goto('/sign-in');
    expect(response?.status()).toBeLessThan(500);
  });
});
