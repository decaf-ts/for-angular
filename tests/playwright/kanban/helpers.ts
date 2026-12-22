/**
 * Shared helpers for the `/features/kanban` model-route browser verification.
 * Requires the Playwright `webServer` frontend on :8110.
 */
import { expect, type Page } from '@playwright/test';

export const BASE_URL = 'http://localhost:8110';
export const KANBAN_URL = `${BASE_URL}/features/kanban`;

async function gotoStable(page: Page, url: string): Promise<void> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await page.goto(url);
      return;
    } catch (error) {
      if (attempt === 2 || !/ERR_ABORTED/.test(String(error))) {
        throw error;
      }
      await page.waitForTimeout(1000);
    }
  }
}

export async function login(page: Page): Promise<void> {
  await gotoStable(page, BASE_URL);
  const user = page
    .locator('[id="username"] input')
    .or(page.getByRole('textbox', { name: /user/i }))
    .first();
  await user.waitFor({ state: 'visible', timeout: 30_000 });
  await user.fill('decaf');
  const pass = page
    .locator('[id="password"] input')
    .or(page.getByRole('textbox', { name: /password/i }))
    .first();
  await pass.fill('Passd123-');
  await page.getByRole('button', { name: /login/i }).click();
  await page.waitForURL(/dashboard|graph|kanban/, { timeout: 30_000 }).catch(() => undefined);
}

export async function openKanban(page: Page): Promise<void> {
  await login(page);
  await gotoStable(page, KANBAN_URL);
  await expect(page.locator('.dcf-kanban')).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.locator('[data-kanban-task-id]')).toHaveCount(7);
}

export async function resetBoard(page: Page): Promise<void> {
  await page.locator('button[aria-label="Reset board"]').click();
  await expect(page.locator('[data-kanban-task-id]')).toHaveCount(7);
}

export function column(page: Page, columnId: string) {
  // Our column exposes its id only through the heading id (`<instance>-<columnId>-heading`).
  return page.locator('ngx-decaf-kanban-column').filter({ has: page.locator(`[id$="-${columnId}-heading"]`) });
}

export function dropzone(page: Page, columnId: string) {
  return column(page, columnId).locator('.dcf-kanban-column-dropzone');
}

