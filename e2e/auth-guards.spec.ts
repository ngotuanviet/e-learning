import { expect, test } from '@playwright/test';

const protectedRoutes = [
  '/study',
  '/manage/course',
  '/manage/member',
  '/manage/order',
  '/manage/coupon',
  '/manage/rating',
  '/manage/comment',
];

test.describe('Protected routes & auth guards', () => {
  for (const route of protectedRoutes) {
    test(`route ${route} responds cleanly without server 500`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(500);
      await expect(page.locator('body')).toBeVisible();
    });
  }
});
