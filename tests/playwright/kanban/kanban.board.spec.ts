/**
 * `/features/kanban` model route — host-controlled loading, error and read-only
 * states through the state radio, plus the narrow-viewport layout of the board.
 */
import { expect, test } from '@playwright/test';
import { openKanban, resetBoard } from './helpers';

// First run also compiles the lazy /kanban route on the dev server.
test.setTimeout(90_000);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openKanban(page);
});

test('host-controlled loading, error, retry, and read-only states', async ({ page }) => {
  await page.locator('label:has(input[value="loading"])').click();
  await expect(page.locator('input[value="loading"]')).toBeChecked();
  await expect(page.locator('[role="status"]').filter({ hasText: 'Loading tasks' })).toBeVisible();
  await expect(page.locator('.dcf-kanban-board')).toHaveCount(0);
  await expect(page.locator('.dcf-kanban__spinner')).toBeVisible();
  await expect(page.locator('ngx-decaf-page ngx-decaf-badge').first()).toHaveText('Loading');

  await resetBoard(page);
  await expect(page.locator('.dcf-kanban-board')).toBeVisible();

  await page.locator('label:has(input[value="error"])').click();
  await expect(page.locator('input[value="error"]')).toBeChecked();
  const alert = page.locator('[role="alert"]');
  await expect(alert).toBeVisible();
  await expect(alert).toContainText(/error/i);
  await expect(alert.getByRole('button', { name: 'Retry' })).toBeVisible();
  await expect(page.locator('ngx-decaf-page ngx-decaf-badge').first()).toHaveText('Error');

  await page.locator('label:has(input[value="read"])').click();
  await expect(page.locator('input[value="read"]')).toBeChecked();
  await expect(page.locator('.dcf-kanban-card__handle')).toHaveCount(0);
  await expect(page.locator('[data-kanban-task-id]')).toHaveCount(7);
  await expect(page.locator('ngx-decaf-page ngx-decaf-badge').first()).toHaveText('Read-only On');
  await page.screenshot({
    path: 'test-results/kanban-artifacts/readonly.png',
    fullPage: true,
  });
});

test('narrow viewport stacks the four columns without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 800 });
  await expect(page.locator('.dcf-kanban-column')).toHaveCount(4);
  const layout = await page.locator('.dcf-kanban-board').evaluate((element) => {
    const columns = Array.from(element.querySelectorAll('.dcf-kanban-column')).map(
      (column) => column.getBoundingClientRect().top
    );
    return {
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
      tops: columns,
    };
  });
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth + 1);
  expect(layout.tops).toEqual([...layout.tops].sort((a, b) => a - b));
  expect(new Set(layout.tops).size).toBe(4);
  await expect(page.locator('[data-kanban-task-id]').first()).toBeVisible();
  await expect(page.locator('[data-kanban-task-id="1"]')).toBeVisible();
  await page.screenshot({
    path: 'test-results/kanban-artifacts/responsive-narrow.png',
    fullPage: true,
  });
});

test.afterEach(async ({ page }) => {
  await resetBoard(page).catch(() => undefined);
});
