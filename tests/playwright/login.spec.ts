/**
 * @module tests/playwright/login.spec
 * @description Login flow through the model-form login page (`/login`,
 * `LoginForm`): credentials fill and the authenticated app navigates to the
 * dashboard with the dashboard title.
 */
import { expect, test } from '@playwright/test';
import { testWithVideo } from './utils/video-fixture';

const baseUrl = 'http://localhost:8110/login';

testWithVideo('Simulate Login', async ({ page }) => {
  await page.goto(baseUrl);
  const username = 'decaf';
  const password = 'Passd123-';

  const usernameInput = page.locator('input[name="username"]');
  await expect(usernameInput).toBeVisible({ timeout: 20000 });
  await usernameInput.fill(username);
  await expect(usernameInput).toHaveValue(username);

  const passwordInput = page.locator('input[name="password"]');
  await passwordInput.fill(password);
  await expect(passwordInput).toHaveValue(password);

  await page.getByRole('button', { name: /login/i }).click();
  await page.waitForURL('**/dashboard', { timeout: 20000 });
  await expect(page).toHaveTitle(/Dashboard/i);
});
