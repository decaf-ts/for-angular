/**
 * @module tests/playwright/dashboard-builder.spec
 * @description End-to-end tests for the dashboard builder model route
 * (`/builders/dashboard`, `BuilderDashboardModel`).
 * @summary Covers the palette composition, save persistence to localStorage
 * through `BuilderDashboardHandler`, the saved composition restored on route
 * re-entry in view mode, per-component delete confirmation through the confirm
 * modal, and view mode without editing affordances. Requires the dev server on
 * port 8110.
 */

import { expect, test } from '@playwright/test';

const baseUrl = 'http://localhost:8110/';
const route = '/builders/dashboard';

async function loginAndNavigate(
  page: import('@playwright/test').Page,
  ready: string = '.dcf-builder-dashboard-palette'
) {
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
  await expect(page.locator(ready)).toBeVisible({ timeout: 30000 });
}

test('compose a dashboard from the palette and persist it (create -> read)', async ({ page }) => {
  await loginAndNavigate(page);

  // Create mode shows the palette bounded by the @dashcomponent() registry.
  await expect(page.locator('.dcf-builder-dashboard-palette')).toBeVisible();
  await expect(page.locator('.dcf-builder-dashboard-palette-item')).toHaveCount(2);

  // Add the first palette component.
  await page.locator('.dcf-builder-dashboard-palette-item').first().click();
  await expect(page.locator('.dcf-builder-dashboard-tile')).toHaveCount(1);

  // Save persists the composition through BuilderDashboardHandler and switches
  // to view mode where the editing affordances are gone.
  await page.getByRole('button', { name: /save dashboard/i }).click();
  await expect(page.locator('.dcf-builder-dashboard-palette')).toHaveCount(0);
  await expect(page.locator('.dcf-builder-dashboard-read')).toBeVisible();
  await expect(page.locator('.dcf-builder-dashboard-tile-delete')).toHaveCount(0);
  const stored = await page.evaluate(() => localStorage.getItem('dashboard-builder:composition'));
  expect(stored).not.toBeNull();
  const saved = JSON.parse(stored as string);
  expect(saved.placements).toHaveLength(1);

  // Re-entering the route restores the saved composition in view mode.
  await loginAndNavigate(page, '.dcf-builder-dashboard-read');
  await expect(page.locator('.dcf-builder-dashboard-read')).toBeVisible();
  await expect(page.locator('.dcf-builder-dashboard-palette')).toHaveCount(0);
  await expect(page.locator('.dcf-builder-dashboard-read ngx-decaf-card')).toHaveCount(1);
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
