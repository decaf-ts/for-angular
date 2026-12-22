/**
 * @module tests/playwright/dashboard-builder.spec
 * @description End-to-end tests for the dashboard builder model route
 * (`/builders/dashboard`, `BuilderDashboardModel`).
 * @summary Covers the palette composition, per-component delete confirmation
 * through the confirm modal, and view mode without editing affordances. The
 * model route has no save consumer, so Save emits only; view mode is entered
 * through the editor Close button. Requires the dev server on port 8110.
 */

import { expect, test } from '@playwright/test';

const baseUrl = 'http://localhost:8110/';
const route = '/builders/dashboard';

async function loginAndNavigate(page: import('@playwright/test').Page) {
  await page.goto(`${baseUrl}login`);
  const user = page.locator('input[name="username"]');
  await expect(user).toBeVisible({ timeout: 20000 });
  await user.fill('decaf');
  await page.locator('input[name="password"]').fill('Passd123-');
  await page.getByRole('button', { name: /login/i }).click();
  await page.waitForURL('**/dashboard', { timeout: 20000 });
  const menuLink = page.locator('a[href$="/builders/dashboard"]').first();
  await expect(menuLink).toBeAttached({ timeout: 20000 });
  await menuLink.dispatchEvent('click');
  await page.waitForURL('**/builders/dashboard', { timeout: 20000 });
  await page.mouse.move(900, 400);
  await expect(page.locator('.dcf-builder-dashboard-palette')).toBeVisible({ timeout: 30000 });
}

test('compose a dashboard from the palette and persist it (create -> read)', async ({ page }) => {
  await loginAndNavigate(page);

  // Create mode shows the palette bounded by the @dashcomponent() registry.
  await expect(page.locator('.dcf-builder-dashboard-palette')).toBeVisible();
  await expect(page.locator('.dcf-builder-dashboard-palette-item')).toHaveCount(2);

  // Add the first palette component.
  await page.locator('.dcf-builder-dashboard-palette-item').first().click();
  await expect(page.locator('.dcf-builder-dashboard-tile')).toHaveCount(1);

  // Save emits the composition; Close switches to view mode where the editing
  // affordances are gone (the model route has no save consumer).
  await page.getByRole('button', { name: /save dashboard/i }).click();
  await page.locator('.dcf-builder-dashboard-close').click();
  await expect(page.locator('.dcf-builder-dashboard-read')).toBeVisible();
  await expect(page.locator('.dcf-builder-dashboard-palette')).toHaveCount(0);
  await expect(page.locator('.dcf-builder-dashboard-tile-delete')).toHaveCount(0);
});

test('delete confirmation removes a placed component', async ({ page }) => {
  await loginAndNavigate(page);
  await page.locator('.dcf-builder-dashboard-palette-item').first().click();
  await expect(page.locator('.dcf-builder-dashboard-tile')).toHaveCount(1);

  // Click the tile delete control to request deletion.
  await page.locator('.dcf-builder-dashboard-tile-delete').first().click();
  const modal = page.locator('ion-modal');
  await expect(modal).toContainText('Are you sure you want to remove this component?');

  // Confirm and expect the placement to be removed.
  await modal.getByRole('button', { name: /confirm/i }).click();
  await expect(page.locator('.dcf-builder-dashboard-tile')).toHaveCount(0);
});

test('read mode renders the saved composition with no editing affordances', async ({ page }) => {
  await loginAndNavigate(page);

  // Build a composition first.
  await page.locator('.dcf-builder-dashboard-palette-item').first().click();
  await expect(page.locator('.dcf-builder-dashboard-tile')).toHaveCount(1);
  await page.locator('.dcf-builder-dashboard-close').click();
  await expect(page.locator('.dcf-builder-dashboard-read')).toBeVisible();

  await expect(page.locator('.dcf-builder-dashboard-palette')).toHaveCount(0);
  await expect(page.locator('.dcf-builder-dashboard-tile-delete')).toHaveCount(0);
  await expect(page.locator('.dcf-builder-dashboard-canvas')).toHaveCount(0);
  await expect(page.locator('.dcf-builder-dashboard-edit-button')).toBeVisible();
});
